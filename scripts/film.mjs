#!/usr/bin/env node
/**
 * One path from a short brief to a finished video, for every named template.
 *
 *   node scripts/film.mjs find "<words>"          which template a request means
 *   node scripts/film.mjs setup                   first run after cloning: checks tools, makes the Python side, says what is missing
 *   node scripts/film.mjs new <name> <template> [--wide|--reel|--both] [--script <file>]   write projects/<name>/film.json to fill in, or a draft from a script
 *   node scripts/film.mjs person <name> "<clip>" [--reel|--wide|--both] [--lang te] [--from 3 --to 60]   a talking clip: cut out the person, time every word, draft the film
 *       ... add --look <look or LUT>, --light split|split-half|split-soft|rembrandt|rim, --blur soft|strong for colour, studio light on the face and a soft background
 *   node scripts/film.mjs look <name> [<look or LUT>|off] [--light split|split-half|split-soft|rembrandt|rim|off] [--side left|right] [--blur soft|strong|off]   change colour, light and background of a film with a clip
 *   node scripts/film.mjs grade <name> "<clip>" [--look cinematic] [--light split] [--blur soft|strong|off] [--from 3 --to 60]   only colour, light and background blur, no graphics, whole clip
 *   node scripts/film.mjs check <name>            unknown scenes, leftover placeholders, too many words, missing files
 *   node scripts/film.mjs voice <name> [--only 1,3] [--redo]   ElevenLabs lines from each scene's "say"; locks words and scene length to them
 *   node scripts/film.mjs voice <name> --file <recording>      use the person's own voice recording instead of an AI voice
 *   node scripts/film.mjs mockup <name>           one frame per scene -> output/<name>/mockup-<size>.jpg
 *   node scripts/film.mjs render <name> [--4k]    video + voice + music at -14 LUFS + QA -> output/<name>/<name>-<size>.mp4
 *   node scripts/film.mjs preview <template>      refresh a scene-list template's own mockup, storyboards and clip
 */
import 'dotenv/config';
import { spawnSync } from 'child_process';
import { createHash } from 'crypto';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, renameSync, rmSync, statSync, statfsSync, symlinkSync, writeFileSync } from 'fs';
import { createRequire } from 'module';
import { tmpdir } from 'os';
import { join, resolve } from 'path';

const [cmd, name, ...rest] = process.argv.slice(2);
const has = (f) => rest.includes(f);
const opt = (f, d) => (has(f) ? rest[rest.indexOf(f) + 1] : d);
const die = (m) => { console.error(m); process.exit(1); };
const json = (p) => JSON.parse(readFileSync(p, 'utf-8'));
const save = (p, o) => writeFileSync(p, JSON.stringify(o, null, 2) + '\n');
const room = () => { try { const d = statfsSync('.'); return (d.bavail * d.bsize) / 1e9; } catch { return 99; } };
if (['person', 'grade', 'render', 'preview'].includes(cmd) && room() < 2) die(`Only ${room().toFixed(1)} GB is free on this disk and a video needs about 2 GB to work in. Free some space, then run this again.`);
const templates = () => readdirSync('templates').filter((s) => existsSync(join('templates', s, 'template.json'))).map((s) => json(join('templates', s, 'template.json')));
const meta = (slug) => (existsSync(join('templates', slug, 'template.json')) ? json(join('templates', slug, 'template.json')) : die(`No template called "${slug}". Try: node scripts/film.mjs find "${slug}"`));
const ff = (args, bin = 'ffmpeg') => { const r = spawnSync(bin, [...(bin === 'ffmpeg' ? ['-hide_banner', '-nostats', '-y'] : []), ...args], { encoding: 'utf-8', maxBuffer: 1 << 26 }); if (r.status !== 0) throw new Error(`${bin}: ${r.stderr.slice(-700)}`); return bin === 'ffmpeg' ? r.stderr : r.stdout; };
const seconds = (f) => Number(ff(['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f], 'ffprobe'));
const sizeName = (reel) => (reel ? 'reel' : 'wide');

/* ------------------------------------------------------------------ find -- */
if (cmd === 'find') {
  const q = [name, ...rest].join(' ').toLowerCase();
  const words = q.split(/[^a-z0-9]+/).filter((w) => w.length > 2);
  const flat = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const list = templates().map((m) => {
    const names = [m.slug, m.name, ...(m.aliases ?? [])].map(flat);
    const exact = names.some((n) => ` ${flat(q)} `.includes(` ${n} `)) ? 50 : 0;
    const text = flat([...names, m.bestFor, m.visualLanguage].join(' '));
    return { m, score: exact + words.reduce((n, w) => n + (names.some((x) => x.split(' ').includes(w)) ? 6 : 0) + (` ${text} `.includes(` ${w} `) ? 1 : 0), 0) };
  }).filter((x) => x.score > 0).sort((a, b) => b.score - a.score).slice(0, 4);
  if (!list.length) die('Nothing matches. See templates/INDEX.md');
  list.forEach(({ m, score }) => console.log(`${score >= 50 ? '=>' : '  '} ${m.slug.padEnd(28)} ${(m.sizes ?? [m.format?.height > m.format?.width ? 'reel' : 'wide']).join('+').padEnd(10)} ${m.bestFor}`));
  process.exit(0);
}
/* ------------------------------------------------------- setup + python -- */
const PY = ['.venv/Scripts/python.exe', '.venv/bin/python'].find((p) => existsSync(p));
const py = (args) => { if (!PY) die('The Python side is not ready. Run: node scripts/film.mjs setup'); const r = spawnSync(PY, args, { stdio: 'inherit', env: { ...process.env, PYTHONUTF8: '1' } }); if (r.status !== 0) process.exit(r.status ?? 1); };
if (cmd === 'setup') {
  const ok = (good, yes, no) => { console.log(`${good ? 'ok   ' : 'FIX  '} ${good ? yes : no}`); return good; };
  const runs = (b, a) => spawnSync(b, a, { encoding: 'utf-8' }).status === 0;
  ok(Number(process.versions.node.split('.')[0]) >= 20, `node ${process.versions.node}`, 'Node 20 or newer is needed');
  ok(runs('ffmpeg', ['-version']) && runs('ffprobe', ['-version']), 'ffmpeg', 'Install ffmpeg and ffprobe and put them on PATH');
  let venv = PY;
  if (!venv) {
    const base = [['py', '-3.12'], ['python3.12'], ['python3.11'], ['python3'], ['python']].find(([b, ...a]) => runs(b, [...a, '-c', 'import sys; sys.exit(0 if (3, 11) <= sys.version_info[:2] <= (3, 12) else 1)']));
    if (base) { console.log('making .venv (a few minutes the first time)'); const [b, ...a] = base; spawnSync(b, [...a, '-m', 'venv', '.venv'], { stdio: 'inherit' }); venv = ['.venv/Scripts/python.exe', '.venv/bin/python'].find((p) => existsSync(p)); if (venv) spawnSync(venv, ['-m', 'pip', 'install', '-q', '-r', 'requirements.txt'], { stdio: 'inherit' }); }
  }
  ok(venv && runs(venv, ['-c', 'import numpy, onnxruntime, faster_whisper']), 'person tools (cut-out, word timing)', 'Python 3.11 or 3.12 with: pip install -r requirements.txt. Only needed for clips of a person and own recordings');
  ok(existsSync('public/template-kit/sfx/ui_click.wav'), 'sounds', 'public/template-kit/sfx is missing. Pull the repository again');
  console.log(`${process.env.ELEVENLABS_API_KEY ? 'ok    AI voice key' : 'note  no ELEVENLABS_API_KEY in .env: films still work, silent of speech, or with your own recording (voice --file)'}`);
  process.exit(0);
}
if (!cmd || !name) die(readFileSync(new URL(import.meta.url), 'utf-8').split('*/')[0].slice(24));

const own = (m) => m.sizes ?? [m.format.height > m.format.width ? 'reel' : 'wide'];
const compId = (m, size) => m.compositionId + (m.film && size === 'reel' ? 'Reel' : '');

/* ---------------------------------------------------------------- render -- */
/** Bundle once; reuse it until something in src/ or public/ changes. Each command marks the bundle it plays from. */
const getBundle = async () => {
  const dir = await makeBundle(); const mark = join(dir, `.use-${process.pid}`); writeFileSync(mark, ''); process.once('exit', () => rmSync(mark, { force: true })); return dir;
};
const alive = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
const makeBundle = async () => {
  const h = createHash('sha1');
  const scan = (d) => { for (const e of readdirSync(d, { withFileTypes: true })) { const p = join(d, e.name); if (e.isDirectory()) scan(p); else { const s = statSync(p); h.update(`${p}|${s.size}|${Math.round(s.mtimeMs)}`); } } };
  ['src', 'public'].forEach(scan);
  const root = resolve('.cache/film'); const dir = join(root, h.digest('hex').slice(0, 12));
  if (existsSync(join(dir, 'index.html'))) return dir;
  const t = Date.now(); const tmp = `${dir}.${process.pid}`; mkdirSync(root, { recursive: true });
  // one bundle at a time: two at once damage webpack's shared cache
  const lock = join(root, 'lock'); let mine = false;
  while (!mine) {
    try { mkdirSync(lock); mine = true; } catch {
      if (existsSync(join(dir, 'index.html'))) return dir;
      try { if (Date.now() - statSync(lock).mtimeMs > 24e4) rmSync(lock, { recursive: true, force: true }); } catch { /* just released */ }
      await new Promise((r) => setTimeout(r, 500));
    }
  }
  process.once('exit', () => { if (mine) rmSync(lock, { recursive: true, force: true }); });
  if (existsSync(join(dir, 'index.html'))) { rmSync(lock, { recursive: true, force: true }); mine = false; return dir; }
  // old bundles go as soon as no running command plays from them
  readdirSync(root).forEach((d) => { const p = join(root, d); if (d === 'lock' || Date.now() - statSync(p).mtimeMs < 12e4) return; if (readdirSync(p).some((f) => f.startsWith('.use-') && alive(Number(f.slice(5))))) return; rmSync(p, { recursive: true, force: true }); });
  // link public/ into the bundle instead of copying it: clips are big and disks are full. Removing the link never touches the files.
  const need = createRequire(import.meta.url); const { bundle } = need('@remotion/bundler'); const { enableTailwind } = await import('@remotion/tailwind-v4');
  try {
    const kit = need(resolve('node_modules/@remotion/bundler/dist/copy-dir.js')); const copy = kit.copyDir;
    kit.copyDir = async (a) => { try { symlinkSync(resolve(a.src), a.dest, 'junction'); } catch { await copy(a); } };
  } catch { /* another version of the bundler: it copies */ }
  await bundle({ entryPoint: resolve('src/index.ts'), outDir: tmp, webpackOverride: (c) => enableTailwind(c) });
  try { renameSync(tmp, dir); } catch { if (!existsSync(join(dir, 'index.html'))) return tmp; rmSync(tmp, { recursive: true, force: true }); }
  rmSync(lock, { recursive: true, force: true }); mine = false;
  console.log(`bundled in ${((Date.now() - t) / 1000).toFixed(0)}s`);
  return dir;
};
const chromiumOptions = { gl: 'angle' };
const open = async (id, inputProps) => {
  const serveUrl = await getBundle();
  const R = await import('@remotion/renderer');
  const browser = await R.openBrowser('chrome', { chromiumOptions });
  const composition = await R.selectComposition({ serveUrl, id, inputProps, puppeteerInstance: browser, chromiumOptions });
  return { R, base: { serveUrl, inputProps, puppeteerInstance: browser, chromiumOptions, composition }, composition, close: () => browser.close({ silent: true }) };
};
const FONT = existsSync('C:/Windows/Fonts/arialbd.ttf') ? "fontfile='C\\:/Windows/Fonts/arialbd.ttf':" : '';
/** One labelled frame per scene. */
const sheet = async (m, props, size, out, extra = []) => {
  const { R, base, composition, close } = await open(compId(m, size), props);
  const tmp = mkdtempSync(join(tmpdir(), 'film-'));
  try {
    const { fps, durationInFrames, width, height, props: full } = composition;
    let shots;
    if (m.film) { let at = 0; shots = full.scenes.map((s) => { const f = Math.round((at + s.sec * 0.8) * fps); at += Math.round(s.sec * fps) / fps; return [f, s.kind]; }); }
    else if (m.kit) shots = m.scenes.map((s) => [Math.round(s.boardAt * fps), s.name]);
    else shots = [0.08, 0.3, 0.5, 0.7, 0.93].map((k) => [Math.round(k * durationInFrames), `${(k * durationInFrames / fps).toFixed(1)}s`]);
    shots.push(...extra.map((s) => [Math.round(s * fps), `${s}s`]));
    const tall = height > width; const w = tall ? 360 : 640; const cols = tall ? Math.min(6, shots.length) : 3; const h = Math.round((w * height) / width);
    let next = 0;
    await Promise.all([0, 1, 2, 3].map(async () => { while (next < shots.length) { const i = next++; await R.renderStill({ ...base, frame: Math.min(durationInFrames - 1, shots[i][0]), scale: w / width, imageFormat: 'jpeg', jpegQuality: 92, output: join(tmp, `r_${i}.jpg`), overwrite: true }); } }));
    shots.forEach(([f, label], i) => ff(['-v', 'error', '-i', join(tmp, `r_${i}.jpg`), '-vf', `scale=${w}:${h},pad=${w}:${h + 40}:0:0:color=0x111111,drawtext=${FONT}text='${i + 1}  ${String(label).replace(/[:\\'%]/g, ' ')}   ${(f / fps).toFixed(1)}s':fontsize=20:fontcolor=white:x=12:y=${h + 9}`, join(tmp, `b_${i}.png`)]));
    mkdirSync(resolve(out, '..'), { recursive: true });
    ff(['-v', 'error', '-start_number', '0', '-i', join(tmp, 'b_%d.png'), '-vf', `tile=${cols}x${Math.ceil(shots.length / cols)}:padding=8:margin=8:color=0x111111`, '-frames:v', '1', ...(out.endsWith('.jpg') ? ['-q:v', '3'] : []), out]);
    console.log(`${size}: ${shots.length} scenes, ${(durationInFrames / fps).toFixed(1)} s -> ${out}`);
  } finally { rmSync(tmp, { recursive: true, force: true }); await close(); }
};
const video = async (m, props, size, out, scale = 1, crf = 16, calm = false) => {
  const { R, base, composition, close } = await open(compId(m, size), props);
  let last = 0; let broke = null;
  try {
    await R.renderMedia({ ...base, codec: 'h264', crf, imageFormat: 'jpeg', jpegQuality: 93, scale, colorSpace: 'bt709', concurrency: calm ? 3 : scale > 1 ? 5 : 8, offthreadVideoCacheSizeInBytes: (calm ? 512 : 1024) * 1048576, outputLocation: out, overwrite: true, onProgress: ({ progress }) => { if (progress - last >= 0.25) { last = progress; console.log(`  ${size} ${Math.round(progress * 100)}%`); } } });
  } catch (e) { broke = e; } finally { await close(); }
  if (broke && calm) throw broke;
  // a busy computer can drop a video frame: once more, slower and with less memory
  if (broke) { console.log(`  ${size} stopped (${String(broke.message).split('\n')[0].slice(0, 160)}), trying again slowly`); await video(m, props, size, out, scale, crf, true); }
};

if (cmd === 'preview') {
  const m = meta(name); const dir = join('templates', name);
  if (!m.film) die('Use scripts/template-kit.mjs build for this one.');
  copyFileSync(m.sourceFile, join(dir, 'Template.tsx'));
  await sheet(m, {}, 'wide', join(dir, 'storyboard.png')); await sheet(m, {}, 'reel', join(dir, 'storyboard-reel.png'));
  const { R, base, close } = await open(compId(m, 'wide'), {});
  await R.renderStill({ ...base, frame: m.previewFrame, output: join(dir, 'preview.png'), overwrite: true }); await close();
  copyFileSync(join(dir, 'preview.png'), join('preview', `${name}.png`));
  if (!has('--no-clip')) for (const s of ['wide', 'reel']) await video(m, {}, s, join(dir, s === 'wide' ? 'preview.mp4' : 'preview-reel.mp4'), 2 / 3, 21);
  process.exit(0);
}

/* --------------------------------------------------------------- project -- */
const dir = join('projects', name); const file = join(dir, 'film.json');
const plain = (s) => s.replace(/\[[^\]]*\]/g, ' ').replace(/\*/g, '').replace(/\s\/\s/g, ' ').trim();
const tokens = (s) => plain(s).split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w));
const norm = (x) => x.toLowerCase().replace(/[^\p{L}\p{N}\p{M}]/gu, '');
/** A first go at the on-screen words: the opening words of a line, longest one stressed. Meant to be rewritten. */
const FILLER = new Set('so and but like well then or um uh okay ok actually basically because that the a an to of is was were are i we you it he she they my your our'.split(' '));
const shorten = (line, max) => { const all = tokens(line); while (all.length > 2 && ['so', 'and', 'but', 'like', 'well', 'then', 'or', 'okay', 'actually', 'basically', 'because'].includes(norm(all[0]))) all.shift(); if (max === 1) return (all.filter((x) => !FILLER.has(norm(x))).sort((p, q) => norm(q).length - norm(p).length)[0] ?? all[0] ?? '').replace(/[.,!?;:"]+$/, ''); const stop = all.findIndex((x, i) => i > 0 && /[.,!?;:]$/.test(x)); const w = all.slice(0, Math.min(max, stop < 0 ? max : stop + 1)).map((x) => x.replace(/[.,!?;:"]+$/, '')); const long = w.reduce((a, x, i) => (x.length > w[a].length ? i : a), 0); return w.map((x, i) => (i === long && w.length > 1 ? `*${x}*` : x)).join(' '); };

/* ------------------------------------------------------------------ look -- */
/** Colour look and background blur for the person's clip. The clip is not changed: the film reads the words in film.json. */
const LOOKS = ['cinematic', 'warm', 'moody', 'clean', 'vintage', 'mono'];
const LIGHTS = ['split', 'split-half', 'split-soft', 'rembrandt', 'rim'];
const lutNames = () => (existsSync('assets/luts') ? readdirSync('assets/luts').filter((f) => f.endsWith('.cube')).map((f) => f.slice(0, -5)) : []);
const pickFrom = (flag, list, usual) => { if (!has(flag)) return undefined; const v = opt(flag); return !v || v.startsWith('--') ? usual : list.includes(v) || v === 'off' ? v : die(`${flag} can be: ${list.join(', ')}, off`); };
const pickLook = (v) => (v === 'off' || LOOKS.includes(v) || lutNames().includes(v) || (/\.cube$/i.test(v) && existsSync(v)) ? v : die(`No look called "${v}".\nLooks: ${LOOKS.join(', ')}, off\nLUTs: ${lutNames().join(', ')}, or the path of a .cube file`));
const wishes = () => ({ blur: pickFrom('--blur', ['soft', 'strong'], 'soft'), light: pickFrom('--light', LIGHTS, 'split'), side: pickFrom('--side', ['left', 'right'], undefined) });
const dress = (film, look, w) => {
  const sp = film.props.speaker; const who = film.person && json(film.person); if (!sp?.video || !who) die('This film shows no clip of a person or place, so there is nothing to grade. Colours of a graphics film are in "brand".');
  const want = (v, old) => (v === undefined ? old : v === 'off' ? undefined : v); const now = { look: want(look, sp.look), light: want(w.light, sp.light), side: want(w.side, w.light ? undefined : sp.side), blur: want(w.blur, /soft|strong/.exec(sp.backdrop ?? '')?.[0]) };
  if (!sp.cutout && (now.light || now.blur)) { console.log('note  no person was found in this clip: colour only, no blur and no face light'); now.light = now.blur = undefined; }
  if (now.light && !now.blur) { now.blur = 'soft'; console.log('note  a face light needs the person apart from the room, so the background is softly blurred too'); }
  const lut = now.look && !LOOKS.includes(now.look) ? now.look : '';
  if (now.look || now.light || now.blur) py(['-m', 'engine.look', name, ...(now.blur ? ['--blur', now.blur] : []), ...(now.light ? ['--light', now.light, ...(now.side ? ['--side', now.side] : [])] : []), ...(lut ? ['--lut', lut] : [])]);
  const made = json(film.person); const d = now.look || now.light || now.blur ? made.dress : {};
  const put = (k, v) => { if (v) sp[k] = v; else delete sp[k]; };
  put('look', now.look); put('light', now.light); put('side', d.side); put('backdrop', d.backdrop); put('room', d.room); put('person', d.person); put('tone', made.speaker.tone);
  return `look ${sp.look ?? 'as filmed'}, light ${sp.light ? `${sp.light} from the ${sp.side}` : 'as filmed'}, background ${sp.backdrop ? `blurred (${now.blur})` : 'as filmed'}`;
};
if (cmd === 'look') {
  if (!existsSync(file)) die(`No ${file}. For a plain clip: node scripts/film.mjs grade ${name} "<clip>"`);
  const f = json(file); const done = dress(f, rest[0] && !rest[0].startsWith('--') ? pickLook(rest[0]) : undefined, wishes()); save(file, f); console.log(done); process.exit(0);
}
if (cmd === 'grade') {
  const clip = rest[0]; if (!clip || !existsSync(clip)) die(`No clip at "${clip}". Usage: node scripts/film.mjs grade <name> "<clip>" [--look <look or LUT>] [--light ${LIGHTS.join('|')}] [--side left|right] [--blur soft|strong|off] [--from 3 --to 60]`);
  if (existsSync(file)) die(`${file} exists already. Change it with: node scripts/film.mjs look ${name} <look> --blur soft`);
  const look = pickLook(opt('--look', 'cinematic')); const wish = { blur: 'soft', ...Object.fromEntries(Object.entries(wishes()).filter(([, v]) => v !== undefined)) };
  py(['-m', 'engine.person', 'prep', clip, name, '--picture', ...['--from', '--to'].flatMap((f) => (has(f) ? [f, opt(f)] : []))]);
  const who = json(join(dir, 'person.json')); const [w, h] = who.size;
  const f = { template: 'speaker-launch', sizes: [w > h ? 'wide' : 'reel'], person: join(dir, 'person.json').replace(/\\/g, '/'), ...(who.sound ? { track: `public/${who.speaker.video}` } : {}), music: '',
    props: { brand: { name: '', tagline: '', url: '', cta: '', logo: '', accent: '#7A2BF5', accent2: '#FF6A2B', ink: '#17102E' }, speaker: who.speaker, captions: 'off', sfx: false, frame: [w, h], scenes: [{ kind: 'clip', sec: who.dur, clip: 0, text: '' }] } };
  const done = dress(f, look, wish); save(file, f); console.log(`Wrote ${file}: ${done}. Next: mockup, then render`); process.exit(0);
}

/* ---------------------------------------------------------------- person -- */
if (cmd === 'person') {
  const clip = rest[0]; if (!clip || !existsSync(clip)) die(`No clip at "${clip}". Usage: node scripts/film.mjs person <name> "<clip>" --reel`);
  const m = meta(opt('--template', 'speaker-launch')); const sizes = has('--both') ? ['wide', 'reel'] : has('--reel') ? ['reel'] : has('--wide') ? ['wide'] : null;
  const look = has('--look') ? pickLook(opt('--look')) : undefined; const wish = wishes();
  const pass = ['--lang', '--from', '--to', '--model'].flatMap((f) => (has(f) ? [f, opt(f)] : [])); const flags = ['--keep-pauses', '--fix-look', '--no-cutout'].filter(has);
  // the clip itself is only read; everything made from it goes to public/<name>/
  py(['-m', 'engine.person', 'prep', clip, name, ...pass, ...flags, ...(has('--wide') ? [] : ['--tall'])]);
  const who = json(join(dir, 'person.json')); if (existsSync(file)) { console.log(`${file} kept as it is.`); process.exit(0); }
  const { composition, close } = await open(compId(m, 'wide'), {}); await close();
  // shots of 2 to 4 seconds that change where the speaker breathes
  const cuts = [0]; who.words.forEach(([w, , e], i) => { const next = who.words[i + 1]; if (!next) return; const len = next[1] - cuts.at(-1); if ((len >= 1.9 && (next[1] - e > 0.22 || /[.?!,]$/.test(w))) || len >= 3.4) cuts.push(Number((next[1] - 0.06).toFixed(2))); });
  if (who.dur - cuts.at(-1) < 1.4 && cuts.length > 1) cuts.pop();
  const cycle = [['side', 'left'], ['person'], ['title'], ['side', 'right'], ['behind'], ['person'], ['title', 'light']];
  const scenes = cuts.map((c, i) => { const to = cuts[i + 1] ?? who.dur; const said = who.words.filter((w) => w[1] >= c - 0.04 && w[1] < to - 0.04).map((w) => w[0]).join(' '); const [kind, mood] = cycle[i % cycle.length]; return { kind, sec: Number((to - c).toFixed(2)), clip: c, text: kind === 'person' || !said ? '' : shorten(said, kind === 'behind' ? 1 : 5).replace(...(kind === 'behind' ? [/\*/g, ''] : ['', ''])), ...(mood ? { mood } : {}), said }; });
  const props = { ...composition.props, speaker: who.speaker, scenes: [...scenes, { kind: 'end', sec: 3.4, text: '' }] }; delete props.words;
  save(file, { template: m.slug, sizes: sizes ?? [who.speaker.ratio < 1 ? 'reel' : 'wide'], person: join(dir, 'person.json').replace(/\\/g, '/'), track: `public/${who.speaker.video}`, music: m.music, musicFrom: m.musicFrom ?? 0, props });
  if (look || Object.values(wish).some(Boolean)) { const f = json(file); console.log(dress(f, look, wish)); save(file, f); }
  save(join(dir, 'sample.json'), { base: composition.props, props: { brand: composition.props.brand } });
  console.log(`Wrote ${file}: ${scenes.length} scenes, ${who.dur} s. Now read templates/${m.slug}/README.md and turn this draft into a film: "said" is what they say in each scene.`);
  process.exit(0);
}
if (cmd === 'new') {
  const m = meta(rest[0] ?? '');
  if (existsSync(file)) die(`${file} exists already. Edit it, or pick another name.`);
  const sizes = has('--both') ? ['wide', 'reel'] : has('--reel') ? ['reel'] : has('--wide') ? ['wide'] : [own(m).includes('reel') ? 'reel' : 'wide'];
  const bad = sizes.filter((s) => !own(m).includes(s));
  if (bad.length) die(`${m.slug} only comes in ${own(m).join(' and ')}. For ${bad.join('/')} use: ${templates().filter((x) => own(x).includes(bad[0])).map((x) => x.slug).join(', ')}`);
  const { composition, close } = await open(compId(m, sizes[0]), {}); await close();
  const props = m.film ? { ...composition.props, scenes: composition.props.scenes.map((s) => Object.fromEntries(Object.entries({ say: '', ...s }).filter(([k, v]) => k === 'say' || k === 'text' || !(v === '' || (Array.isArray(v) && !v.length))))) } : { ...composition.props, ...m.exampleProps };
  mkdirSync(dir, { recursive: true });
  if (has('--script')) {
    if (!m.film) die(`${m.slug} has fixed scenes, so it cannot be drafted from a script. Use one of: ${templates().filter((x) => x.film).map((x) => x.slug).join(', ')}`);
    const said = readFileSync(opt('--script'), 'utf-8').replace(/\r/g, '').split(/\n+|(?<=[.!?।])\s+/).map((x) => x.trim()).filter((x) => /[\p{L}\p{N}]/u.test(x)); if (!said.length) die('That script is empty.');
    const kinds = m.scenes.filter((x) => x.draft).map((x) => x.name);
    props.scenes = [...said.map((say, i) => ({ kind: kinds[i % kinds.length], sec: Math.max(1.6, Number((0.7 + tokens(say).length / 2.6).toFixed(1))), text: shorten(say, 6), say })), { kind: 'end', sec: 3.6, text: '', say: '' }];
  }
  save(file, { template: m.slug, sizes, voice: null, music: m.music ?? 'BGM/discover.mp3', musicFrom: m.musicFrom ?? 0, ...(m.money ? { currency: '$' } : {}), props });
  save(join(dir, 'sample.json'), { base: composition.props, props: has('--script') ? { brand: props.brand } : props }); // their own script is not sample text
  console.log(`Wrote ${file}. Read templates/${m.slug}/README.md, then replace every placeholder.`);
  process.exit(0);
}
if (!existsSync(file)) die(`No ${file}. Start with: node scripts/film.mjs new ${name} <template>`);
const film = json(file); const m = { ...meta(film.template) }; if (film.compositionId) m.compositionId = film.compositionId; const P = film.props; const OUT = join('output', name);

/** Spoken words with times, when the film follows a clip of a person or their own recording. */
const heard = film.person ? json(film.person) : null;
/** When each on-screen word is said, in scene seconds. Words that are never said land beside their neighbours. */
const land = (s) => {
  if (s.times || s.clip === undefined || !heard || !s.text) return s.times;
  const said = heard.words.filter((w) => w[1] >= s.clip - 0.15 && w[1] < s.clip + s.sec); const shown = plain(s.text).split(/\s+/).filter(Boolean); let k = 0; let t = 0; let hits = 0;
  const times = shown.map((x) => { const j = said.findIndex((y, n) => n >= k && norm(y[0]) === norm(x)); if (j >= 0) { k = j + 1; hits++; t = Math.max(0, said[j][1] - s.clip); } return Number(Math.max(0, t - 0.06).toFixed(2)); });
  return hits >= shown.length * 0.7 ? times : undefined;
};
const viewOf = (kind) => { const [from, borrowed] = kind.split('/'); return (borrowed ? templates().find((x) => x.film && x.slug === from) : m)?.scenes.find((x) => x.name === (borrowed ?? kind)); };
/** Words that are only said late would leave a full-screen scene empty, so there they start at once instead. */
const LATE = 0.7;
const isLate = (s, times) => times?.length > 0 && times[0] > LATE && !viewOf(s.kind)?.onCamera;
const EMPTY = { text: '', sub: '', items: [], images: [], prefix: '', suffix: '', mood: '' };
const ready = () => (m.film ? { ...P, ...(heard ? { words: heard.words } : {}), scenes: P.scenes.map(({ say, said, voiceFile, voiceAt, times: given, ...s }) => { const times = land({ ...s, times: given }); return { ...EMPTY, ...s, ...(times && !isLate(s, times) ? { times } : {}) }; }) } : { currency: film.currency ?? '$', ...P });
/** Every word and amount a viewer can read, as [path, value]. */
const SKIP = /(^|\.)(kind|mood|accent2?|ink|logo|images?|sfx|sec|times|say|said|clip|speaker|words|captions|look|light|side|backdrop|room|person|frame|voiceFile|voiceAt|crew|progress)(\.|$)/;
const leaves = (v, at = '') => (v && typeof v === 'object' ? Object.entries(v).flatMap(([k, x]) => leaves(x, at ? `${at}.${k}` : k)) : [[at, v]]).filter(([k, x]) => !SKIP.test(k) && (typeof x === 'number' || (typeof x === 'string' && /\p{L}|\d/u.test(x) && !/^#[0-9a-f]{3,8}$|\.(png|jpe?g|mp4|webm|mov|webp|svg|mp3)$/i.test(x))));
/** Sample words left in the film would be claims nobody made. "keep": ["..."] in film.json allows one on purpose. */
const leftovers = () => {
  const f = join(dir, 'sample.json'); if (!existsSync(f)) return [];
  const { base, props } = json(f); const old = new Set([...leaves(base), ...leaves(props)].map(([, x]) => String(x).trim())); const keep = new Set((film.keep ?? []).map(String));
  const amount = (k, x) => (typeof x === 'number' ? /(value|number|amounts?|goal|price|count)(\.\d+)?$/i.test(k) : /\d|[$€₹%]/.test(x));
  return leaves({ ...base, ...P }).filter(([, x]) => old.has(String(x).trim()) && !keep.has(String(x).trim())).map(([k, x]) => [k, x, amount(k, x) || (typeof x === 'string' && (tokens(x).length > 2 || /(name|brand|role|channel|title)$/i.test(k)))]).filter(([, x, hard]) => hard || typeof x === 'string');
};

const MEDIA = /\.(png|jpe?g|webp|mp4|webm|mov)$/i;
const files = (v, at = '') => (v && typeof v === 'object' ? Object.entries(v).flatMap(([k, x]) => files(x, at ? `${at}.${k}` : k)) : typeof v === 'string' && MEDIA.test(v) ? [[at, v]] : []);
const sampleFiles = () => {
  const f = join(dir, 'sample.json'); if (!existsSync(f)) return [];
  const { base, props } = json(f); const old = new Set([...files(base), ...files(props)].map(([, x]) => x)); const keep = new Set(film.keep ?? []);
  return files({ ...base, ...P }).filter(([, x]) => old.has(x) && !keep.has(x));
};

/** Songs under licence are not in the repository. The closest of our own beds stands in. */
const bedFor = (f) => { const cat = json('BGM/catalog.json').tracks; const mood = cat.find((t) => `BGM/${t.file}` === f)?.mood ?? ''; return /funky|driving|bold/.test(mood) ? 'BGM/own/drive.mp3' : /emotional|cinematic/.test(mood) ? 'BGM/own/deep.mp3' : 'BGM/own/calm.mp3'; };
const problems = () => {
  const bad = []; const note = [];
  const text = JSON.stringify({ ...P, scenes: P.scenes?.map(({ say, said, ...s }) => s) });
  for (const w of ['your brand', 'yourbrand', 'your name', 'your channel', 'studio name', 'lorem', 'todo', 'invoice 001']) if (text.toLowerCase().includes(w)) bad.push(`placeholder text left in: "${w}"`);
  const left = leftovers(); left.filter((x) => x[2]).forEach(([k, x]) => bad.push(`sample text left in ${k}: "${x}". Replace it, or add it to "keep" if it is true for this film`));
  sampleFiles().forEach(([k, x]) => bad.push(`sample picture or clip left in ${k}: ${x}. Use the user's own, or add it to "keep"`));
  const soft = left.filter((x) => !x[2]).map(([, x]) => `"${x}"`); if (soft.length) note.push(`small labels still from the sample: ${[...new Set(soft)].join(', ')}`);
  if (m.fixedText && !film.compositionId && !film.keepFixedText) bad.push(`${m.slug} has words in its code (${m.fixedText.slice(0, 4).join(' / ')} ...). Copy ${m.sourceFile}, edit the words, register it beside the original and set "compositionId" in film.json`);
  (film.sizes ?? []).filter((s) => !own(m).includes(s)).forEach((s) => bad.push(`${m.slug} has no ${s} version`));
  if (m.film) {
    const kinds = m.scenes.map((s) => s.name); let end = null;
    P.scenes.forEach((s, i) => {
      const [from, borrowed] = s.kind.split('/'); const other = borrowed ? templates().find((x) => x.film && x.slug === from) : m;
      const view = other?.scenes.find((x) => x.name === (borrowed ?? s.kind));
      const at = `scene ${i + 1} (${s.kind})`; const n = tokens(s.text ?? '').length;
      if (!view) bad.push(`${at}: unknown kind. Use ${(borrowed && other ? other.scenes.map((x) => `${from}/${x.name}`) : kinds).join(', ')}`);
      if (view?.onCamera && !P.speaker?.video) bad.push(`${at}: shows the person, and there is no clip yet. Run film.mjs person <name> "<clip>", or use a scene without a person`);
      else if (view?.onCamera && s.clip === undefined) bad.push(`${at}: needs "clip", the second of the person's clip it shows`);
      const first = land(s); if (isLate(s, first)) note.push(`${at}: the words on screen are only said ${first[0].toFixed(1)} s in, so they appear early. Better: put the start of the spoken line on screen too`);
      if (s.clip !== undefined && s.say) bad.push(`${at}: has both "clip" (their own voice) and "say" (AI voice). Keep one`);
      if (s.clip !== undefined && heard && s.clip + s.sec > heard.dur + 0.1) bad.push(`${at}: runs past the end of the clip (${heard.dur} s)`);
      if (s.clip !== undefined && heard && end !== null && Math.abs(end - s.clip) > 0.05) for (const c of [end, s.clip]) { const w = heard.words.find((x) => c > x[1] + 0.08 && c < x[2] - 0.08); if (w) note.push(`${at}: the cut at ${c.toFixed(2)} s is inside the word "${w[0]}"`); }
      end = s.clip === undefined ? null : s.clip + s.sec;
      (view?.needs ?? []).filter((k) => !(k === 'images|items' ? s.images?.length || s.items?.length : Array.isArray(s[k]) ? s[k].length : s[k])).forEach((k) => bad.push(`${at}: needs ${k.replace('|', ' or ')}`));
      if (n > 9) bad.push(`${at}: ${n} words on screen, keep it to 9`);
      if ((s.text?.split('*').length ?? 1) % 2 === 0) bad.push(`${at}: unmatched * in text`);
      const need = 0.9 + n * 0.22 + (s.items?.length ?? 0) * (['list', 'prompt', 'phone', 'panels'].includes(s.kind) ? 0.25 : 0);
      if (s.sec < need && !s.voiceFile) note.push(`${at}: ${s.sec} s is short for its words, try ${need.toFixed(1)}`);
      if (/(^|\/)number$/.test(s.kind) && s.value === undefined) bad.push(`${at}: needs a value`);
      if (i && P.scenes[i - 1].kind === s.kind) note.push(`${at}: same kind twice in a row`);
      const lim = view?.maxItems; if (lim !== undefined && (s.items?.length ?? 0) > lim) bad.push(`${at}: shows ${lim} items at most, has ${s.items.length}`);
      (s.images ?? []).forEach((f) => { if (!/^https?:/.test(f) && !existsSync(join('public', f))) bad.push(`${at}: public/${f} is missing`); });
    });
    if (P.scenes[0]?.kind !== 'clip' && !/(^|\/)end$/.test(P.scenes.at(-1).kind)) note.push('the film does not finish on an "end" scene');
    if (P.brand.logo && !existsSync(join('public', P.brand.logo))) bad.push(`logo public/${P.brand.logo} is missing`);
    for (const k of ['accent', 'accent2', 'ink']) if (!/^#[0-9a-f]{6}$/i.test(P.brand[k])) bad.push(`brand.${k} must look like #E8683C`);
  }
  if (m.money && (film.currency ?? '$') === '$') note.push('amounts show as dollars. Set "currency" to "₹" or another sign, or "" when the number is not money');
  if (film.music && !existsSync(film.music)) { if (existsSync(bedFor(film.music))) note.push(`music ${film.music} is not on this computer, using ${bedFor(film.music)}`); else bad.push(`music ${film.music} is missing`); }
  if (film.track && !existsSync(film.track)) bad.push(`${film.track} is missing. Run film.mjs person or voice --file again`);
  return { bad, note };
};
const guard = () => { const { bad, note } = problems(); note.forEach((x) => console.log(`note  ${x}`)); bad.forEach((x) => console.log(`FIX   ${x}`)); if (bad.length) process.exit(1); };

if (cmd === 'check') { guard(); console.log('ready'); process.exit(0); }

/* ----------------------------------------------------------------- voice -- */
if (cmd === 'voice') {
  if (has('--file')) {
    // their own recording: find each scene's line in it, then cut the scenes to the speech
    const src = opt('--file'); if (!src || !existsSync(src)) die(`No recording at "${src}"`); if (!m.film) die('Own recordings work with scene-list templates only.');
    mkdirSync(join(dir, 'voice'), { recursive: true }); const track = join(dir, 'voice', `track${src.match(/\.\w+$/)?.[0] ?? '.wav'}`).replace(/\\/g, '/'); if (resolve(src) !== resolve(track)) copyFileSync(src, track);
    const out = join(dir, 'person.json'); py(['-m', 'engine.person', 'words', track, out, ...['--lang', '--model'].flatMap((f) => (has(f) ? [f, opt(f)] : []))]);
    const d = json(out); d.dur = Number(seconds(track).toFixed(2)); save(out, d); const lines = P.scenes.filter((s) => s.say?.trim()); if (!lines.length) die('Write each scene\'s spoken line in "say" first, so the recording can be matched to the scenes.');
    let k = 0; const lost = [];
    lines.forEach((s) => { const want = tokens(s.say).map(norm); let best = [0, k]; for (let j = k; j < Math.min(d.words.length, k + 40); j++) { const got = d.words.slice(j, j + want.length + 3).map((w) => norm(w[0])); const hit = want.filter((w) => got.includes(w)).length / want.length + (got[0] === want[0] ? 0.2 : 0); if (hit > best[0] + 0.01) best = [hit, j]; } if (best[0] < 0.45) { lost.push(s); return; } k = best[1]; s.clip = Math.max(0, Number((d.words[k][1] - 0.08).toFixed(2))); k += Math.max(1, want.length - 2); });
    if (lost.length) die(`These lines were not found in the recording. Make "say" match what is spoken:\n${lost.map((s) => `  ${s.say}`).join('\n')}`);
    lines.forEach((s, i) => { s.sec = Number(((lines[i + 1]?.clip ?? d.dur) - s.clip).toFixed(2)); s.said = s.say; delete s.say; delete s.times; delete s.voiceFile; delete s.voiceAt; });
    film.person = out.replace(/\\/g, '/'); film.track = track; save(file, film); console.log(`voice: ${lines.length} scenes follow your recording, film is now ${P.scenes.reduce((n, s) => n + s.sec, 0).toFixed(1)} s`); process.exit(0);
  }
  const key = process.env.ELEVENLABS_API_KEY;
  if (!key) {
    if (!m.film) die('ELEVENLABS_API_KEY is not set in .env');
    // no key: keep the film watchable by giving each line the time it takes to say
    P.scenes.forEach((s) => { if (s.say?.trim()) s.sec = Math.max(s.kind === 'end' ? 3.2 : 1.6, Number((0.7 + tokens(s.say).length / 2.5).toFixed(1))); }); save(file, film);
    console.log('No ELEVENLABS_API_KEY in .env, so no AI voice was made. Scene lengths now fit the script. Add a key and run this again, or use your own recording: voice <name> --file <recording>'); process.exit(0);
  }
  const v = film.voice ?? (film.voice = {}); v.id ??= 'cgSgspJ2msm6clMCkdW9'; v.model ??= 'eleven_v4'; v.stability ??= 0.35;
  const lines = m.film ? P.scenes : film.lines ?? die('This template has fixed timing: add "lines": [{ "at": 0.4, "say": "..." }] to film.json');
  const only = opt('--only')?.split(',').map((n) => Number(n) - 1); mkdirSync(join(dir, 'voice'), { recursive: true });
  let used = 0; const jobs = lines.map((s, i) => [s, i]).filter(([s, i]) => s.say?.trim() && (!only || only.includes(i))); const failed = [];
  const one = async ([s, i]) => {
    const id = createHash('sha1').update([s.say, v.id, v.model, v.stability].join('|')).digest('hex').slice(0, 8); const base = join(dir, 'voice', `${String(i + 1).padStart(2, '0')}_${id}`);
    if (has('--redo') || !existsSync(`${base}.json`)) {
      const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${v.id}/with-timestamps?output_format=mp3_44100_128`, { method: 'POST', headers: { 'xi-api-key': key, 'content-type': 'application/json' }, body: JSON.stringify({ text: s.say, model_id: v.model, voice_settings: { stability: v.stability, similarity_boost: 0.85 } }) });
      if (!r.ok) { failed.push(`line ${i + 1}: ${r.status} ${(await r.text()).slice(0, 200)}`); return; }
      const d = await r.json(); used += s.say.length; writeFileSync(`${base}.mp3`, Buffer.from(d.audio_base64, 'base64')); save(`${base}.json`, d.alignment ?? d.normalized_alignment ?? {});
    }
    // word starts from character starts, skipping [tags]
    const a = json(`${base}.json`); const w = []; let depth = 0; let cur = null;
    (a.characters ?? []).forEach((c, k) => { if (c === '[') depth++; if (!depth && !/\s/.test(c)) { if (!cur) w.push((cur = { w: '', t: a.character_start_times_seconds[k], e: 0 })); cur.w += c; cur.e = a.character_end_times_seconds[k]; } else cur = null; if (c === ']') depth = Math.max(0, depth - 1); });
    const spoken = w.filter((x) => /[\p{L}\p{N}]/u.test(x.w)); const dur = seconds(`${base}.mp3`); const end = spoken.at(-1)?.e ?? dur;
    s.voiceFile = `${base}.mp3`.replace(/\\/g, '/');
    if (!m.film) return;
    s.voiceAt = i ? 0.22 : 0.3; s.sec = Math.max(1.6, Math.round((s.voiceAt + end + (i === lines.length - 1 ? 1.8 : 0.4)) * 30) / 30, s.kind === 'end' ? 3.2 : 0);
    const shown = plain(s.text ?? '').split(/\s+/).filter(Boolean); let k = 0; let t = 0; let hits = 0;
    const times = shown.map((x) => { const j = spoken.findIndex((y, n) => n >= k && norm(y.w) === norm(x)); if (j >= 0) { k = j + 1; hits++; t = spoken[j].t; } return Number((s.voiceAt + t - 0.06).toFixed(2)); });
    if (shown.length && hits >= shown.length * 0.7) s.times = times; else delete s.times;
  };
  for (let i = 0; i < jobs.length; i += 2) await Promise.all(jobs.slice(i, i + 2).map(one));
  save(file, film); console.log(`voice: ${jobs.length - failed.length} of ${jobs.length} lines, ${used} characters used${m.film ? `, film is now ${P.scenes.reduce((n, s) => n + s.sec, 0).toFixed(1)} s` : ''}`);
  if (failed.length) die(failed.join('\n'));
  process.exit(0);
}
if (cmd === 'mockup') { guard(); for (const s of film.sizes) await sheet(m, ready(), s, join(OUT, `mockup-${s}.jpg`)); process.exit(0); }

/* ------------------------------------------------------------ mix + master -- */
const loud = (f) => Number(ff(['-i', f, '-af', 'ebur128', '-f', 'null', '-']).split('Summary:').at(-1).match(/I:\s+(-?[\d.]+|-inf)/)[1]) || -70;
const master = (raw, out) => {
  const D = seconds(raw); const tmp = mkdtempSync(join(tmpdir(), 'mix-'));
  try {
    const hasFx = ff(['-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=index', '-of', 'csv=p=0', raw], 'ffprobe').trim();
    const input = ['-i', raw]; const f = [hasFx ? '[0:a]aresample=48000,aformat=channel_layouts=stereo[fx]' : `anullsrc=r=48000:cl=stereo:d=${D}[fx]`]; const buses = ['[fx]']; let n = 1; let at = 0; const vox = [];
    (m.film ? P.scenes : film.lines ?? []).forEach((s) => { if (s.voiceFile) { const ms = Math.round((m.film ? at + s.voiceAt : s.at) * 1000); input.push('-i', s.voiceFile); f.push(`[${n}:a]highpass=f=80,volume=${(-16.5 - loud(s.voiceFile)).toFixed(1)}dB,aresample=48000,aformat=channel_layouts=stereo,adelay=${ms}:all=1[v${n}]`); vox.push(`[v${n++}]`); } if (m.film) at += Math.round(s.sec * 30) / 30; });
    if (film.track && m.film) {
      // the person's own sound: neighbouring scenes play as one piece, so there is no click or gap at a cut
      const parts = []; let from = 0; P.scenes.forEach((s) => { const len = Math.round(s.sec * 30) / 30; const last = parts.at(-1); if (s.clip !== undefined) { if (last && Math.abs(last.at + last.len - from) < 0.001 && Math.abs(last.clip + last.len - s.clip) < 0.05) last.len += len; else parts.push({ at: from, clip: s.clip, len }); } from += len; });
      const gain = (-16.5 - loud(film.track)).toFixed(1);
      parts.forEach((q) => { input.push('-i', film.track); const tail = Math.min(0.12, Math.max(0, D - q.at - q.len)); f.push(`[${n}:a]atrim=${q.clip.toFixed(3)}:${(q.clip + q.len + tail).toFixed(3)},asetpts=PTS-STARTPTS,highpass=f=80,volume=${gain}dB,acompressor=threshold=0.12:ratio=2.5:attack=8:release=160,aresample=48000,aformat=channel_layouts=stereo,afade=t=in:d=0.015,afade=t=out:st=${Math.max(0, q.len + tail - 0.06).toFixed(3)}:d=0.06,adelay=${Math.round(q.at * 1000)}:all=1[v${n}]`); vox.push(`[v${n++}]`); });
    }
    if (vox.length) f.push(`${vox.join('')}amix=inputs=${vox.length}:normalize=0,apad=whole_dur=${D},asplit=2[vo][key]`), buses.push('[vo]');
    const song = film.music && (existsSync(film.music) ? film.music : bedFor(film.music));
    if (song) {
      const bed = join(tmp, 'bed.wav'); ff(['-v', 'error', '-stream_loop', '-1', '-ss', String(song === film.music ? film.musicFrom ?? 0 : 0), '-t', String(D), '-i', song, '-ar', '48000', '-ac', '2', bed]);
      input.push('-i', bed); f.push(`[${n}:a]volume=${((vox.length ? -20 : -16.5) - loud(bed)).toFixed(1)}dB,afade=t=in:d=0.25,afade=t=out:st=${Math.max(0, D - 1.4)}:d=1.4[m0]`, vox.length ? '[m0][key]sidechaincompress=threshold=0.02:ratio=6:attack=25:release=380[mus]' : '[m0]anull[mus]'); buses.push('[mus]');
    } else if (vox.length) f.push('[key]anullsink');
    f.push(`${buses.join('')}amix=inputs=${buses.length}:normalize=0:duration=first[a]`);
    const pre = join(tmp, 'pre.wav'); ff(['-v', 'error', ...input, '-filter_complex', f.join(';'), '-map', '[a]', '-t', String(D), '-c:a', 'pcm_f32le', pre]);
    const done = join(tmp, 'done.wav'); let gain = -14 - loud(pre);
    for (let k = 0; k < 4; k++) { ff(['-v', 'error', '-i', pre, '-af', `volume=${gain.toFixed(2)}dB,aresample=192000,alimiter=limit=0.84:attack=4:release=90:level=false,aresample=48000`, '-c:a', 'pcm_s24le', done]); const i = loud(done); if (Math.abs(i + 14) < 0.3) break; gain += -14 - i; }
    ff(['-v', 'error', '-i', raw, '-i', done, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-movflags', '+faststart', '-shortest', out]);
  } finally { rmSync(tmp, { recursive: true, force: true }); }
};
if (cmd === 'render') {
  guard(); mkdirSync(OUT, { recursive: true }); let failed = 0;
  for (const s of film.sizes) {
    const big = has('--4k'); const stem = `${name}-${s}${big ? '-4k' : ''}`; let out = join(OUT, `${stem}.mp4`);
    for (let k = 2; existsSync(out); k++) out = join(OUT, `${stem}-v${k}.mp4`); // finished videos are never overwritten
    const raw = join(dir, `raw-${s}.mp4`); await video(m, ready(), s, raw, big ? 2 : 1); master(raw, out); rmSync(raw);
    const q = spawnSync(process.execPath, ['scripts/qa_gate.mjs', out, '--out-dir', join(OUT, 'qa', s), ...(m.allowPurple ? ['--allow-blue-purple', m.allowPurple] : [])], { encoding: 'utf-8' });
    console.log(q.stdout.trim()); if (q.status) failed++;
    if (statSync(out).size > 28e6) { const small = out.replace(/\.mp4$/, '-phone.mp4'); const kb = Math.min(9000, Math.floor((25e6 * 8) / seconds(out) / 1000) - 192); ff(['-v', 'error', '-i', out, ...(big ? ['-vf', s === 'reel' ? 'scale=1080:-2' : 'scale=-2:1080'] : []), '-c:v', 'libx264', '-preset', 'medium', '-b:v', `${kb}k`, '-maxrate', `${Math.round(kb * 1.3)}k`, '-bufsize', `${kb * 2}k`, '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', small]); console.log(`Phone copy (${(statSync(small).size / 1e6).toFixed(0)} MB, small enough to send): ${small}`); }
  }
  process.exit(failed ? 1 : 0);
}
die(`Unknown command "${cmd}"`);
