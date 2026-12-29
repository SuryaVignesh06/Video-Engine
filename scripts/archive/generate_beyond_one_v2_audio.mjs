import "dotenv/config";
import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import { createWriteStream, mkdirSync } from "fs";
import { join } from "path";
import { Readable } from "stream";
import { pipeline } from "stream/promises";

const OUT_DIR = join(process.cwd(), "public", "beyond-one", "audio-v2");
mkdirSync(OUT_DIR, { recursive: true });

const client = new ElevenLabsClient();

async function saveStream(stream, outPath) {
  const readable = typeof stream.getReader === "function" ? Readable.fromWeb(stream) : stream;
  await pipeline(readable, createWriteStream(outPath));
}

// 1-minute punchy, confident, modern female agency script (~145 words w/ beat pauses -> ~55-58s!)
const SCRIPT_TEXT = [
  "Beyond One. The creative studio for brands ready to move forward.",
  "Where rough ideas finally take shape — bold, sharp, and unmistakable.",
  "Brand strategy. Logo design. Visual identity. Websites. Packaging. Social content. Campaigns. And film. All under one roof.",
  "Built for real ambition. No juggling freelancers, no mixed messages, no boring templates.",
  "From the very first Instagram scroll, to a fast modern website, to the campaign that brings them back.",
  "Our core reflects our craft.",
  "One studio uniting vision, design, and motion — so every single detail clicks.",
  "Clear briefs. Smart systems. Crisp layouts. Fast builds. Every piece shaped around one shared story.",
  "Dynamic minds. Turning bold ideas into living motion that stops the scroll.",
  "We design brands people recognize on a shelf, in a feed, and across the world.",
  "Connecting your brand, your website, your audience, and your growth — in one coherent direction.",
  "Make your brand impossible to overlook. Start your project at Beyond One.",
].join(" ");

const NEW_SFX = [
  {
    file: "el_beat_drop.mp3",
    text: "Crisp upbeat modern commercial bass drop with tight punchy kick impact and bright sparkling air flash",
    durationSeconds: 1.3,
    promptInfluence: 0.72,
  },
  {
    file: "el_strobe_riser.mp3",
    text: "Fast energetic electronic swoosh riser building excitement into a sharp drum snap, sleek Apple commercial style",
    durationSeconds: 1.6,
    promptInfluence: 0.75,
  },
  {
    file: "el_pop_bright.mp3",
    text: "Short crisp playful modern UI pop click bubble sound, bright and clean",
    durationSeconds: 0.5,
    promptInfluence: 0.85,
  },
];

async function main() {
  // Sarah (EXAVITQu4vr4xnSDxMaL): young, confident, crisp American female commercial voice
  console.log("1) Generating 60s female voiceover with eleven_v4 (Sarah)...");
  const vo = await client.textToSpeech.convert("EXAVITQu4vr4xnSDxMaL", {
    text: SCRIPT_TEXT,
    modelId: "eleven_v4",
    outputFormat: "mp3_44100_128",
    voiceSettings: {
      stability: 0.38,
      similarityBoost: 0.82,
    },
  });
  await saveStream(vo, join(OUT_DIR, "voiceover_sarah.mp3"));
  console.log("   -> saved voiceover_sarah.mp3");

  console.log("2) Generating extra upbeat SFX with eleven_text_to_sound_v3...");
  for (const sfx of NEW_SFX) {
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
  console.log("Done.");
}

main().catch((err) => {
  console.error("FATAL:", err?.statusCode ?? "", err?.message ?? err);
  process.exit(1);
});
