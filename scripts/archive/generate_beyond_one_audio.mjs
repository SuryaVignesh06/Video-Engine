import "dotenv/config";
import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import { createWriteStream, mkdirSync } from "fs";
import { join } from "path";
import { Readable } from "stream";
import { pipeline } from "stream/promises";

const OUT_DIR = join(process.cwd(), "public", "beyond-one", "audio");
mkdirSync(OUT_DIR, { recursive: true });

const client = new ElevenLabsClient();

async function saveStream(stream, outPath) {
  const readable = typeof stream.getReader === "function" ? Readable.fromWeb(stream) : stream;
  await pipeline(readable, createWriteStream(outPath));
}

const SCRIPT_TEXT =
  "Beyond One. Where bold ideas take shape. Strategy, identity, websites, campaigns, and film — all under one roof. Built for brands that refuse to blend in. From the very first scroll, to the final enquiry. One studio. Clear vision. Crafted to make them stop, and stare. We turn flat concepts into living motion. One coherent direction, connecting your brand everywhere people look. Make your brand impossible to overlook. Beyond One.";

const SFX_SPECS = [
  {
    file: "el_intro_sub_boom.mp3",
    text: "Deep minimalist luxury branding studio sub-bass cinematic impact with subtle warm airy tail, clean and refined",
    durationSeconds: 2.2,
    promptInfluence: 0.65,
  },
  {
    file: "el_glass_whoosh.mp3",
    text: "Silky smooth modern motion graphics air whoosh panning gently across stereo field, clean studio transition",
    durationSeconds: 0.9,
    promptInfluence: 0.7,
  },
  {
    file: "el_pillar_cascade.mp3",
    text: "Crisp rapid editorial sequence of sleek tactile cards fanning upward into place with light airy swoosh",
    durationSeconds: 1.4,
    promptInfluence: 0.65,
  },
  {
    file: "el_toggle_snap.mp3",
    text: "Ultra-crisp minimalist UI tactile pill toggle switch click with subtle muted mechanical snap, Apple keynote style",
    durationSeconds: 0.6,
    promptInfluence: 0.85,
  },
  {
    file: "el_whip_orange.mp3",
    text: "Punchy high-energy commercial whip-pan transition whoosh with tight sub thump and crisp transient snap",
    durationSeconds: 0.8,
    promptInfluence: 0.75,
  },
  {
    file: "el_end_shimmer.mp3",
    text: "Refined warm minimalist crystalline glass logo resolve chime with soft lush low pad tail",
    durationSeconds: 2.2,
    promptInfluence: 0.65,
  },
];

async function main() {
  console.log("1) Generating voiceover with eleven_v4 (George)...");
  const vo = await client.textToSpeech.convert("JBFqnCBsd6RMkjVDRZzb", {
    text: SCRIPT_TEXT,
    modelId: "eleven_v4",
    outputFormat: "mp3_44100_128",
    voiceSettings: {
      stability: 0.48,
      similarityBoost: 0.8,
    },
  });
  await saveStream(vo, join(OUT_DIR, "voiceover.mp3"));
  console.log("   -> saved voiceover.mp3");

  console.log("2) Generating bespoke studio SFX with eleven_text_to_sound_v3...");
  for (const sfx of SFX_SPECS) {
    try {
      const audio = await client.textToSoundEffects.convert({
        text: sfx.text,
        modelId: "eleven_text_to_sound_v3",
        durationSeconds: sfx.durationSeconds,
        promptInfluence: sfx.promptInfluence,
      });
      await saveStream(audio, join(OUT_DIR, sfx.file));
      console.log(`   -> saved ${sfx.file}`);
    } catch (err) {
      console.error(`   !! failed ${sfx.file}:`, err?.statusCode ?? "", err?.message ?? err);
    }
  }

  console.log("3) Generating minimalist branding agency score with music_v2_5...");
  try {
    const music = await client.music.compose({
      prompt:
        "Minimalist modern creative branding agency showreel instrumental track, sleek soft electronic pulse around 112 BPM, warm analog synth pads, subtle tight percussion groove, confident Apple-style launch film atmosphere, builds cleanly in the middle and resolves smoothly to an airy final chord, strictly instrumental with no vocals",
      musicLengthMs: 32000,
      modelId: "music_v2_5",
    });
    await saveStream(music, join(OUT_DIR, "score.mp3"));
    console.log("   -> saved score.mp3");
  } catch (err) {
    console.error("   !! music.compose skipped/failed:", err?.statusCode ?? "", err?.message ?? err);
  }

  console.log("Done.");
}

main().catch((err) => {
  console.error("FATAL:", err?.statusCode ?? "", err?.message ?? err);
  process.exit(1);
});
