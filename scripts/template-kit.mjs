/**
 * Fast multi-template renderer: bundles ONCE, then renders many templates.
 *
 *   node scripts/template-kit.mjs check  [slug ...] [--every 18] [--from s --to s] [--out dir] [--lanes 3]   QA contact sheets
 *   node scripts/template-kit.mjs build  [slug ...]    preview.png + storyboard.png + preview.mp4 + Template.tsx copy
 *
 * No slug = every template whose template.json has "kit": true.
 */
import { spawnSync } from 'child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync } from 'fs';
import { tmpdir } from 'os';
import { basename, join, resolve } from 'path';
import { bundle } from '@remotion/bundler';
import { renderFrames, renderMedia, renderStill, selectComposition, openBrowser } from '@remotion/renderer';
import { enableTailwind } from '@remotion/tailwind-v4';

const argv = process.argv.slice(2);
const mode = argv[0];
const flag = (n, d) => (argv.includes(n) ? argv[argv.indexOf(n) + 1] : d);
const flagVals = new Set(['--every', '--from', '--to', '--out', '--concurrency', '--lanes'].map((f) => flag(f)).filter(Boolean));
let slugs = argv.slice(1).filter((a) => !a.startsWith('--') && !flagVals.has(a));
if (!['check', 'build'].includes(mode)) {
  console.error('Usage: node scripts/template-kit.mjs <check|build> [slug ...]');
  process.exit(1);
}
const readMeta = (s) => JSON.parse(readFileSync(resolve('templates', s, 'template.json'), 'utf-8'));
if (!slugs.length) slugs = readdirSync('templates').filter((s) => existsSync(join('templates', s, 'template.json')) && readMeta(s).kit);

const ff = (args) => {
  const r = spawnSync('ffmpeg', ['-v', 'error', '-y', ...args], { encoding: 'utf-8' });
  if (r.status !== 0) throw new Error(r.stderr);
};
const FONT = existsSync('C:/Windows/Fonts/arialbd.ttf') ? "fontfile='C\\:/Windows/Fonts/arialbd.ttf':" : '';
const conc = Number(flag('--concurrency', 5));

const t0 = Date.now();
const serveUrl = await bundle({ entryPoint: resolve('src/index.ts'), webpackOverride: (c) => enableTailwind(c) });
const browser = await openBrowser('chrome', { chromiumOptions: { gl: 'angle' } });
const chromiumOptions = { gl: 'angle' };
console.log(`bundled in ${((Date.now() - t0) / 1000).toFixed(1)}s`);

let failed = 0;
const queue = [...slugs];
const work = async (slug) => {
  const start = Date.now();
  const tmp = mkdtempSync(join(tmpdir(), 'kit-'));
  try {
    const meta = readMeta(slug);
    const inputProps = {};
    const composition = await selectComposition({ serveUrl, id: meta.compositionId, inputProps, puppeteerInstance: browser, chromiumOptions });
    const { fps, durationInFrames } = composition;
    if (mode === 'check') {
      const every = Number(flag('--every', 18));
      const a = Math.round(Number(flag('--from', 0)) * fps);
      const b = Math.min(durationInFrames - 1, Math.round(Number(flag('--to', 1e6)) * fps));
      const out = resolve(flag('--out', 'output/_kit_check'));
      mkdirSync(out, { recursive: true });
      await renderFrames({ composition, serveUrl, inputProps, puppeteerInstance: browser, chromiumOptions, outputDir: tmp, imageFormat: 'jpeg', jpegQuality: 88, scale: 0.25, everyNthFrame: every, frameRange: [a, b], concurrency: conc, muted: true, onStart: () => {}, onFrameUpdate: () => {} });
      const files = readdirSync(tmp).filter((f) => f.endsWith('.jpeg')).sort((x, y) => Number(x.match(/(\d+)\.jpeg$/)[1]) - Number(y.match(/(\d+)\.jpeg$/)[1]));
      files.forEach((f, i) => renameSync(join(tmp, f), join(tmp, `s_${String(i).padStart(4, '0')}.jpg`)));
      ff(['-start_number', '0', '-framerate', String(fps / every), '-i', join(tmp, 's_%04d.jpg'), '-vf', `drawtext=${FONT}text='%{pts\\:flt\\:${a / fps}}':fontsize=17:fontcolor=red:box=1:boxcolor=white:x=2:y=2,tile=4x${Math.ceil(files.length / 4)}:padding=4`, '-frames:v', '1', '-q:v', '3', join(out, `${slug}.jpg`)]);
    } else {
      const dir = resolve('templates', slug);
      const src = resolve(meta.sourceFile);
      if (existsSync(src)) copyFileSync(src, join(dir, 'Template.tsx'));
      await Promise.all([
        renderStill({ composition, serveUrl, inputProps, puppeteerInstance: browser, chromiumOptions, frame: meta.previewFrame, output: join(dir, 'preview.png'), overwrite: true }),
        renderMedia({ composition, serveUrl, inputProps, puppeteerInstance: browser, chromiumOptions, codec: 'h264', crf: 21, imageFormat: 'jpeg', jpegQuality: 90, scale: 2 / 3, concurrency: conc, outputLocation: join(dir, 'preview.mp4'), overwrite: true }),
      ]);
      mkdirSync('preview', { recursive: true });
      copyFileSync(join(dir, 'preview.png'), resolve('preview', `${slug}.png`));
      // Storyboard: one labelled frame per scene, taken straight from the rendered preview.
      const n = meta.scenes.length;
      const cols = n <= 4 ? 2 : 3;
      meta.scenes.forEach((s, i) => ff(['-ss', String(s.boardAt), '-i', join(dir, 'preview.mp4'), '-frames:v', '1', '-vf', `scale=640:360,pad=640:404:0:0:color=0x111111,drawtext=${FONT}text='${String(i + 1).padStart(2, '0')}  ${s.name.replace(/[:\\'%]/g, ' ')}   ${s.boardAt}s':fontsize=20:fontcolor=white:x=12:y=372`, join(tmp, `b_${i}.png`)]));
      ff(['-start_number', '0', '-i', join(tmp, 'b_%d.png'), '-vf', `tile=${cols}x${Math.ceil(n / cols)}:padding=8:margin=8:color=0x111111`, '-frames:v', '1', join(dir, 'storyboard.png')]);
    }
    console.log(`ok   ${slug}  ${((Date.now() - start) / 1000).toFixed(1)}s`);
  } catch (e) {
    failed++;
    console.error(`FAIL ${slug}: ${e.message?.slice(0, 900)}`);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
};
// A few templates at a time share one bundle and one browser.
const lanes = Math.min(Number(flag('--lanes', 3)), slugs.length);
await Promise.all(Array.from({ length: lanes }, async () => { while (queue.length) await work(queue.shift()); }));
await browser.close({ silent: true });
if (basename(serveUrl).startsWith('remotion-webpack-bundle')) rmSync(serveUrl, { recursive: true, force: true });
process.exit(failed ? 1 : 0);
