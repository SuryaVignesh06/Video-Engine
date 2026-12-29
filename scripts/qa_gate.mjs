#!/usr/bin/env node
/**
 * Antigravity Automated Video QA Gate (pure Node.js + FFmpeg/FFprobe).
 *
 * Audits any rendered MP4 against studio & anti-AI-slop rules:
 *   1. Stream integrity (codec, pixel format, colorspace, FPS, audio specs)
 *   2. Loudness & true peak via `ebur128=peak=true`
 *   3. Empty / flat mid-film gap detection (>= 0.3s) & blank frame-0 warning
 *   4. Blue-purple AI-slop pixel ratio (warn >= 15%, fail >= 30% unless overridden)
 *   5. Motion cadence curve (flags flat static holds > 4.0s)
 *   6. Contact sheet (`qa_sheet.png`, 4x3 grid, zero drawtext dependency)
 *
 * Usage:
 *   node scripts/qa_gate.mjs <video.mp4> [--out-dir <dir>] [--allow-blue-purple "reason"]
 */

import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

function parseArgs(argv) {
  const args = { videoPath: null, outDir: null, allowBluePurple: null };
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (token === '--out-dir' && argv[i + 1]) {
      args.outDir = argv[++i];
    } else if (token === '--allow-blue-purple') {
      const next = argv[i + 1];
      if (next && !next.startsWith('--')) {
        args.allowBluePurple = argv[++i];
      } else {
        args.allowBluePurple = 'explicitly allowed';
      }
    } else if (!token.startsWith('--') && !args.videoPath) {
      args.videoPath = token;
    } else {
      throw new Error(`Unknown or incomplete argument: ${token}`);
    }
  }
  if (!args.videoPath) {
    throw new Error('Usage: node scripts/qa_gate.mjs <video.mp4> [--out-dir <dir>] [--allow-blue-purple "reason"]');
  }
  return args;
}

function parseRate(rateStr) {
  if (!rateStr || !rateStr.includes('/')) return Number(rateStr) || 0;
  const [num, den] = rateStr.split('/').map(Number);
  return den ? num / den : 0;
}

function runBin(bin, args, opts = {}) {
  const res = spawnSync(bin, args, {
    encoding: opts.binary ? undefined : 'utf8',
    maxBuffer: opts.maxBuffer ?? 64 * 1024 * 1024,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  if (res.error) {
    throw new Error(`Failed to run ${bin}: ${res.error.message}`);
  }
  return res;
}

function rgbToHsv(r, g, b) {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  const s = max === 0 ? 0 : d / max;
  const v = max;
  let h = 0;
  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return [h, s, v];
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const videoPath = path.resolve(args.videoPath);
  if (!fs.existsSync(videoPath)) {
    throw new Error(`Video not found: ${videoPath}`);
  }
  const outDir = path.resolve(args.outDir ?? path.join(path.dirname(videoPath), 'qa'));
  fs.mkdirSync(outDir, { recursive: true });

  const warnings = [];
  const failures = [];

  // 1. FFprobe metadata
  const probeRes = runBin('ffprobe', [
    '-v', 'error',
    '-show_entries', 'stream=codec_type,codec_name,pix_fmt,color_primaries,color_transfer,color_space,width,height,r_frame_rate,avg_frame_rate,sample_rate,channels,bit_rate,nb_frames:format=duration,size,bit_rate',
    '-of', 'json',
    videoPath,
  ]);
  if (probeRes.status !== 0) {
    throw new Error(`ffprobe failed: ${probeRes.stderr}`);
  }
  const probe = JSON.parse(probeRes.stdout);
  const videoStream = (probe.streams || []).find((s) => s.codec_type === 'video');
  const audioStream = (probe.streams || []).find((s) => s.codec_type === 'audio');
  if (!videoStream) {
    throw new Error('No video stream found in file.');
  }

  const width = Number(videoStream.width);
  const height = Number(videoStream.height);
  const fps = Number(parseRate(videoStream.r_frame_rate).toFixed(3));
  const avgFps = Number(parseRate(videoStream.avg_frame_rate).toFixed(3));
  const duration = Number(probe.format?.duration || 0);
  const sizeMB = Number(((Number(probe.format?.size || 0)) / (1024 * 1024)).toFixed(2));
  const bitRateMbps = Number(((Number(probe.format?.bit_rate || 0)) / 1_000_000).toFixed(2));

  if (videoStream.codec_name !== 'h264') {
    warnings.push(`Video codec is "${videoStream.codec_name}" (preferred: h264 for universal playback).`);
  }
  if (videoStream.pix_fmt !== 'yuv420p') {
    warnings.push(`Pixel format is "${videoStream.pix_fmt}" (preferred: yuv420p).`);
  }
  if (videoStream.color_transfer === 'smpte2084' || videoStream.color_space === 'bt2020nc') {
    warnings.push(`HDR colorspace detected (${videoStream.color_space}/${videoStream.color_transfer}); tone-map to bt709 SDR for web/social.`);
  }
  if (fps > 0 && avgFps > 0 && Math.abs(fps - avgFps) > 0.5) {
    warnings.push(`Variable frame rate suspected (r_frame_rate=${fps}, avg_frame_rate=${avgFps}).`);
  }
  if (!audioStream) {
    warnings.push('No audio stream detected ("sound is half the film").');
  } else {
    if (Number(audioStream.sample_rate) !== 48000) {
      warnings.push(`Audio sample rate is ${audioStream.sample_rate} Hz (preferred: 48000 Hz).`);
    }
    if (Number(audioStream.channels) < 2) {
      warnings.push(`Audio has ${audioStream.channels} channel (preferred: 2 stereo).`);
    }
  }

  // 2. Loudness & True Peak (ebur128)
  let loudness = null;
  if (audioStream) {
    const loudRes = runBin('ffmpeg', [
      '-hide_banner',
      '-nostats',
      '-i', videoPath,
      '-af', 'ebur128=peak=true:framelog=quiet',
      '-f', 'null',
      '-',
    ]);
    const text = `${loudRes.stdout || ''}\n${loudRes.stderr || ''}`;
    const summaryIdx = text.lastIndexOf('Summary:');
    const summary = summaryIdx >= 0 ? text.slice(summaryIdx) : text;
    const iMatch = summary.match(/I:\s*(-?[\d.]+)\s*LUFS/i);
    const lraMatch = summary.match(/LRA:\s*(-?[\d.]+)\s*LU/i);
    const peakMatch = summary.match(/(?:True peak|Peak):\s*(-?[\d.]+)\s*dBFS/i);
    loudness = {
      integratedLufs: iMatch ? Number(iMatch[1]) : null,
      lraLu: lraMatch ? Number(lraMatch[1]) : null,
      truePeakDbfs: peakMatch ? Number(peakMatch[1]) : null,
    };
    if (loudness.truePeakDbfs !== null && loudness.truePeakDbfs > -0.1) {
      failures.push(`Audio peak clips or touches ceiling (${loudness.truePeakDbfs} dBFS > -0.1 dBFS).`);
    }
    if (loudness.integratedLufs !== null) {
      if (loudness.integratedLufs < -22) {
        warnings.push(`Audio integrated loudness is very quiet (${loudness.integratedLufs} LUFS; target -14 to -12.5 LUFS).`);
      } else if (loudness.integratedLufs > -11.0) {
        warnings.push(`Audio integrated loudness is hot (${loudness.integratedLufs} LUFS; target -14 to -12.5 LUFS).`);
      }
    }
  }

  // 3. Raw RGB frame sampling & pixel metrics
  const isPortrait = height > width;
  const targetMax = 160;
  let sw = isPortrait ? Math.round((width / height) * targetMax) : targetMax;
  let sh = isPortrait ? targetMax : Math.round((height / width) * targetMax);
  sw = Math.max(32, sw - (sw % 2));
  sh = Math.max(32, sh - (sh % 2));

  const sampleFps = Number(Math.min(3.5, Math.max(0.75, 180 / Math.max(1, duration))).toFixed(3));
  const rawRes = runBin(
    'ffmpeg',
    [
      '-hide_banner',
      '-loglevel', 'error',
      '-i', videoPath,
      '-vf', `fps=${sampleFps},scale=${sw}:${sh}:flags=area`,
      '-f', 'rawvideo',
      '-pix_fmt', 'rgb24',
      '-',
    ],
    { binary: true, maxBuffer: 96 * 1024 * 1024 },
  );
  if (rawRes.status !== 0) {
    throw new Error(`FFmpeg frame sampling failed: ${rawRes.stderr.toString('utf8')}`);
  }

  const buf = rawRes.stdout;
  const frameBytes = sw * sh * 3;
  const pixelCount = sw * sh;
  const numFrames = Math.floor(buf.length / frameBytes);

  const lumaBuf = new Float32Array(pixelCount);
  let prevLuma = null;

  let flatStreak = 0;
  let flatStartSec = 0;
  const flatGaps = [];

  let staticStreak = 0;
  let staticStartSec = 0;
  const staticHolds = [];

  let bpSum = 0;
  let bpMax = 0;
  let bpMaxTime = 0;
  let bpFramesOver30 = 0;

  let motionSum = 0;
  let motionCount = 0;
  let frame0Stats = null;

  for (let f = 0; f < numFrames; f++) {
    const tSec = f / sampleFps;
    const base = f * frameBytes;
    let lumaTotal = 0;
    let bpPixels = 0;

    for (let i = 0; i < pixelCount; i++) {
      const idx = base + i * 3;
      const r = buf[idx];
      const g = buf[idx + 1];
      const b = buf[idx + 2];
      const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      lumaBuf[i] = luma;
      lumaTotal += luma;

      const [h, s, v] = rgbToHsv(r, g, b);
      if (h >= 235 && h <= 305 && s >= 0.28 && v >= 0.15) {
        bpPixels++;
      }
    }

    const meanLuma = lumaTotal / pixelCount;
    let varSum = 0;
    for (let i = 0; i < pixelCount; i++) {
      const d = lumaBuf[i] - meanLuma;
      varSum += d * d;
    }
    const stdLuma = Math.sqrt(varSum / pixelCount);

    let edgeSum = 0;
    let edgeCount = 0;
    for (let y = 0; y < sh - 1; y++) {
      const row = y * sw;
      for (let x = 0; x < sw - 1; x++) {
        const cur = lumaBuf[row + x];
        edgeSum += Math.abs(cur - lumaBuf[row + x + 1]) + Math.abs(cur - lumaBuf[row + sw + x]);
        edgeCount += 2;
      }
    }
    const edgeMean = edgeCount ? edgeSum / edgeCount : 0;

    const bpRatio = bpPixels / pixelCount;
    bpSum += bpRatio;
    if (bpRatio > bpMax) {
      bpMax = bpRatio;
      bpMaxTime = tSec;
    }
    if (bpRatio >= 0.30) bpFramesOver30++;

    if (f === 0) {
      frame0Stats = { meanLuma: Number(meanLuma.toFixed(1)), stdLuma: Number(stdLuma.toFixed(1)), edgeMean: Number(edgeMean.toFixed(2)) };
      if (meanLuma < 10 && stdLuma < 5) {
        warnings.push(`Frame 0 is near-blank (luma=${frame0Stats.meanLuma}, std=${frame0Stats.stdLuma}) — "Frame 0 is the poster".`);
      }
    }

    const isMidFilm = tSec >= 0.45 && tSec <= Math.max(0.45, duration - 0.5);
    const isEmptyFlat = stdLuma < 8.0 && edgeMean < 1.8;
    if (isMidFilm && isEmptyFlat) {
      if (flatStreak === 0) flatStartSec = tSec;
      flatStreak++;
    } else if (flatStreak > 0) {
      const gapDur = flatStreak / sampleFps;
      if (gapDur >= 0.3) {
        flatGaps.push({ startSec: Number(flatStartSec.toFixed(2)), durSec: Number(gapDur.toFixed(2)) });
      }
      flatStreak = 0;
    }

    if (prevLuma) {
      let diffSum = 0;
      for (let i = 0; i < pixelCount; i++) {
        diffSum += Math.abs(lumaBuf[i] - prevLuma[i]);
      }
      const delta = diffSum / pixelCount;
      motionSum += delta;
      motionCount++;

      if (isMidFilm && delta < 0.75) {
        if (staticStreak === 0) staticStartSec = tSec;
        staticStreak++;
      } else if (staticStreak > 0) {
        const holdDur = staticStreak / sampleFps;
        if (holdDur >= 4.0) {
          staticHolds.push({ startSec: Number(staticStartSec.toFixed(2)), durSec: Number(holdDur.toFixed(2)) });
        }
        staticStreak = 0;
      }
    }

    prevLuma = new Float32Array(lumaBuf);
  }

  if (flatStreak > 0 && flatStreak / sampleFps >= 0.3) {
    flatGaps.push({ startSec: Number(flatStartSec.toFixed(2)), durSec: Number((flatStreak / sampleFps).toFixed(2)) });
  }
  if (staticStreak > 0 && staticStreak / sampleFps >= 4.0) {
    staticHolds.push({ startSec: Number(staticStartSec.toFixed(2)), durSec: Number((staticStreak / sampleFps).toFixed(2)) });
  }

  const meanBpRatio = numFrames ? bpSum / numFrames : 0;
  const meanMotion = motionCount ? motionSum / motionCount : 0;

  if (flatGaps.length > 0) {
    failures.push(
      `Empty/flat mid-film frame gap(s) >= 0.3s: ${flatGaps.map((g) => `${g.startSec}s (${g.durSec}s)`).join(', ')}`,
    );
  }
  if (staticHolds.length > 0) {
    warnings.push(
      `Static hold(s) >= 4.0s with minimal frame motion: ${staticHolds.map((h) => `${h.startSec}s (${h.durSec}s)`).join(', ')}`,
    );
  }
  if (numFrames > 0 && meanMotion < 1.2) {
    warnings.push(`Very low average motion (${meanMotion.toFixed(2)} luma delta/sample) — verify film does not feel like a slideshow.`);
  }

  const bpOverRatio = numFrames ? bpFramesOver30 / numFrames : 0;
  if (!args.allowBluePurple) {
    if (meanBpRatio >= 0.30 || bpOverRatio >= 0.25) {
      failures.push(
        `Blue-purple AI-slop pixel ratio too high (mean=${(meanBpRatio * 100).toFixed(1)}%, peak=${(bpMax * 100).toFixed(1)}% at ${bpMaxTime.toFixed(1)}s, ${(bpOverRatio * 100).toFixed(0)}% of frames >= 30%). Pass --allow-blue-purple "<reason>" if intentional.`,
      );
    } else if (meanBpRatio >= 0.15 || bpFramesOver30 > 0) {
      warnings.push(
        `Elevated blue-purple pixel ratio (mean=${(meanBpRatio * 100).toFixed(1)}%, peak=${(bpMax * 100).toFixed(1)}% at ${bpMaxTime.toFixed(1)}s).`,
      );
    }
  }

  // 4. Contact sheet (4x3 grid = 12 frames, zero drawtext)
  const tileCount = 12;
  const sheetPath = path.join(outDir, 'qa_sheet.png');
  const sheetFps = Math.max(0.05, tileCount / Math.max(0.5, duration)).toFixed(4);
  const tileW = isPortrait ? 270 : 384;
  const sheetRes = runBin('ffmpeg', [
    '-hide_banner',
    '-loglevel', 'error',
    '-y',
    '-i', videoPath,
    '-vf', `fps=${sheetFps},scale=${tileW}:-2:flags=lanczos,tile=4x3:padding=8:margin=8:color=0x111111`,
    '-frames:v', '1',
    sheetPath,
  ]);
  const sheetCreated = sheetRes.status === 0 && fs.existsSync(sheetPath);
  if (!sheetCreated) {
    warnings.push(`Could not generate qa_sheet.png: ${sheetRes.stderr}`);
  }

  const status = failures.length > 0 ? 'FAIL' : warnings.length > 0 ? 'WARN' : 'PASS';
  const report = {
    status,
    file: videoPath,
    stream: {
      width,
      height,
      fps,
      avgFps,
      durationSec: Number(duration.toFixed(3)),
      sizeMB,
      bitRateMbps,
      codec: videoStream.codec_name,
      pixFmt: videoStream.pix_fmt,
      colorSpace: videoStream.color_space || null,
      colorTransfer: videoStream.color_transfer || null,
      audioCodec: audioStream?.codec_name || null,
      sampleRate: audioStream ? Number(audioStream.sample_rate) : null,
      channels: audioStream ? Number(audioStream.channels) : null,
    },
    loudness,
    visual: {
      sampledFrames: numFrames,
      sampleFps,
      sampleResolution: `${sw}x${sh}`,
      frame0: frame0Stats,
      meanMotion: Number(meanMotion.toFixed(3)),
      meanBluePurplePct: Number((meanBpRatio * 100).toFixed(2)),
      maxBluePurplePct: Number((bpMax * 100).toFixed(2)),
      maxBluePurpleAtSec: Number(bpMaxTime.toFixed(2)),
      bluePurpleOverride: args.allowBluePurple,
      flatMidFilmGaps: flatGaps,
      staticHolds,
    },
    contactSheet: sheetCreated ? sheetPath : null,
    warnings,
    failures,
  };

  const reportPath = path.join(outDir, 'qa_report.json');
  fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));

  console.log(`\n=== ANTIGRAVITY QA GATE: ${status} ===`);
  console.log(`File:     ${videoPath}`);
  console.log(`Stream:   ${width}x${height} @ ${fps}fps | ${duration.toFixed(2)}s | ${sizeMB} MB | ${bitRateMbps} Mbps | ${videoStream.codec_name}/${videoStream.pix_fmt}`);
  if (loudness) {
    console.log(`Audio:    ${audioStream.codec_name} ${audioStream.sample_rate}Hz ${audioStream.channels}ch | I=${loudness.integratedLufs ?? '?'} LUFS | LRA=${loudness.lraLu ?? '?'} LU | Peak=${loudness.truePeakDbfs ?? '?'} dBFS`);
  } else {
    console.log('Audio:    NONE');
  }
  console.log(`Visual:   motion=${report.visual.meanMotion} | blue-purple mean=${report.visual.meanBluePurplePct}% (peak ${report.visual.maxBluePurplePct}% @ ${report.visual.maxBluePurpleAtSec}s) | flat gaps=${flatGaps.length} | static holds=${staticHolds.length}`);
  if (sheetCreated) console.log(`Sheet:    ${sheetPath}`);
  console.log(`Report:   ${reportPath}`);

  if (warnings.length) {
    console.log('\nWARNINGS:');
    for (const w of warnings) console.log(`  [WARN] ${w}`);
  }
  if (failures.length) {
    console.log('\nFAILURES:');
    for (const f of failures) console.log(`  [FAIL] ${f}`);
  }
  console.log('');

  if (status === 'FAIL') {
    process.exit(1);
  }
}

try {
  main();
} catch (err) {
  console.error(`[QA GATE ERROR] ${err.message}`);
  process.exit(1);
}
