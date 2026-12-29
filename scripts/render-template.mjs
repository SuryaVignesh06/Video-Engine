/**
 * Pure JavaScript (Node ESM) Remotion Template Runner.
 * Replaces Python for all motion graphics template previewing & rendering.
 *
 * Usage:
 *   node scripts/render-template.mjs <template-slug> --still [--frame 18] [--props file.json --out mockup.png]
 *   node scripts/render-template.mjs <template-slug> --render --out output/<name>/<name>.mp4 [--props projects/<name>/props.json]
 */

import { spawnSync } from "child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync } from "fs";
import { join, resolve } from "path";

const args = process.argv.slice(2);
const slug = args[0];
if (!slug) {
  console.error("Usage: node scripts/render-template.mjs <template-slug> [--still|--render] [--props file.json] [--out file.mp4] [--frame N]");
  process.exit(1);
}

const isStill = args.includes("--still") || !args.includes("--render");
const getFlag = (flag, fallback) => {
  const idx = args.indexOf(flag);
  return idx >= 0 && args[idx + 1] ? args[idx + 1] : fallback;
};

const templateMetaPath = resolve("templates", slug, "template.json");
if (!existsSync(templateMetaPath)) {
  console.error(`Template not found: ${templateMetaPath}`);
  process.exit(1);
}

const meta = JSON.parse(readFileSync(templateMetaPath, "utf-8"));
const compId = meta.compositionId;
const propsArg = getFlag("--props", null);
const frame = getFlag("--frame", String(meta.previewFrame ?? 18));

const q = (s) => (s.includes(" ") ? `"${s}"` : s);

if (isStill) {
  // With --out the still goes there and the template's own preview stays as it is.
  const customOut = getFlag("--out", null);
  const outPngRel = customOut ?? join("templates", slug, "preview.png");
  const outPng = resolve(outPngRel);
  const mirrorPng = resolve("preview", `${slug}.png`);
  mkdirSync(resolve(outPng, ".."), { recursive: true });
  mkdirSync(resolve("preview"), { recursive: true });
  const cmdArgs = ["remotion", "still", "src/index.ts", compId, q(outPngRel), `--frame=${frame}`];
  if (propsArg) cmdArgs.push(`--props=${q(propsArg)}`);
  const res = spawnSync("npx", cmdArgs, { stdio: "inherit", shell: true });
  if (res.status !== 0) process.exit(res.status ?? 1);
  if (customOut) {
    console.log(`Still saved -> ${outPng}`);
  } else {
    copyFileSync(outPng, mirrorPng);
    console.log(`Preview saved -> ${outPng} and ${mirrorPng}`);
  }
} else {
  const defaultOutRel = join("output", slug, `${slug}_render.mp4`);
  const outMp4Arg = getFlag("--out", defaultOutRel);
  const outMp4 = resolve(outMp4Arg);
  mkdirSync(resolve(outMp4, ".."), { recursive: true });
  const cmdArgs = [
    "remotion",
    "render",
    "src/index.ts",
    compId,
    q(outMp4Arg),
    "--image-format=jpeg",
    "--jpeg-quality=93",
    "--concurrency=4",
    "--codec=h264",
    "--crf=16",
  ];
  if (propsArg) cmdArgs.push(`--props=${q(propsArg)}`);
  const res = spawnSync("npx", cmdArgs, { stdio: "inherit", shell: true });
  if (res.status !== 0) process.exit(res.status ?? 1);
  console.log(`Rendered -> ${outMp4}`);
}
