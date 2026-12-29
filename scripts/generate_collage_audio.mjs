import "dotenv/config";
import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import { createReadStream, createWriteStream, mkdirSync, writeFileSync } from "fs";
import { join } from "path";
import { Readable } from "stream";
import { pipeline } from "stream/promises";

const PUBLIC_DIR = join(process.cwd(), "public", "beyond-one-collage");
const PROJ_DIR = join(process.cwd(), "projects", "beyond_one_collage");
mkdirSync(PUBLIC_DIR, { recursive: true });
mkdirSync(PROJ_DIR, { recursive: true });

const client = new ElevenLabsClient();

async function saveStream(stream, outPath) {
  const readable = typeof stream.getReader === "function" ? Readable.fromWeb(stream) : stream;
  await pipeline(readable, createWriteStream(outPath));
}

// Exact user-supplied script verbatim — dramatic editorial pacing w/ natural ellipses
const SCRIPT_TEXT =
  "Most great ideas... die right here. Half-formed. Blurry. Stuck inside your head. " +
  "You spend months chasing logos... fighting algorithms... stitching together websites that still don't feel like you. " +
  "An idea isn't a brand... until the world can feel it. " +
  "From your visual identity... to a website that converts. " +
  "From your Instagram presence... to marketing that actually moves people. " +
  "You bring the raw idea. We build everything it takes... to make it unforgettable. " +
  "Beyond One. We make it a brand.";

const FOLEY_SFX = [
  {
    file: "sfx_watch_tick.mp3",
    text: "Subtle intimate antique brass pocket watch ticking rhythmically at 120 BPM on a quiet wooden desk, warm dry close-mic foley",
    durationSeconds: 3.5,
    promptInfluence: 0.85,
  },
  {
    file: "sfx_shutter_snap.mp3",
    text: "Crisp vintage 35mm DSLR mechanical camera shutter click snap, dry close microphone, refined editorial sound",
    durationSeconds: 0.6,
    promptInfluence: 0.9,
  },
  {
    file: "sfx_paper_flip.mp3",
    text: "Tactile thick cream cardstock editorial paper sliding softly across a wooden studio table, warm subtle rustle",
    durationSeconds: 0.8,
    promptInfluence: 0.85,
  },
  {
    file: "sfx_pen_stroke.mp3",
    text: "Short fountain pen ink scratch writing on heavy matte cotton paper, quiet intimate ASMR foley",
    durationSeconds: 1.4,
    promptInfluence: 0.82,
  },
  {
    file: "sfx_chime_resolve.mp3",
    text: "Single warm antique brass harmonic chime bell resolving softly with delicate shimmer tail, cinematic luxury agency logo reveal",
    durationSeconds: 2.2,
    promptInfluence: 0.8,
  },
];

async function main() {
  const voPath = join(PUBLIC_DIR, "voiceover.mp3");
  console.log("1) Generating intimate editorial VO (George, eleven_v4)...");
  const vo = await client.textToSpeech.convert("JBFqnCBsd6RMkjVDRZzb", {
    text: SCRIPT_TEXT,
    modelId: "eleven_v4",
    outputFormat: "mp3_44100_128",
    voiceSettings: {
      stability: 0.52,
      similarityBoost: 0.86,
      style: 0.28,
      useSpeakerBoost: true,
    },
  });
  await saveStream(vo, voPath);
  console.log("   -> saved", voPath);

  console.log("2) Transcribing voiceover.mp3 with ElevenLabs scribe_v3 for exact word timestamps...");
  const tr = await client.speechToText.convert({
    file: createReadStream(voPath),
    modelId: "scribe_v3",
    timestampsGranularity: "word",
    languageCode: "eng",
  });
  writeFileSync(join(PROJ_DIR, "scribe_transcript.json"), JSON.stringify(tr, null, 2), "utf-8");
  const lines = [];
  for (const w of tr.words || []) {
    if (w.type === "spacing") continue;
    lines.push(`${Number(w.start).toFixed(2).padStart(6, " ")} -> ${Number(w.end).toFixed(2).padStart(6, " ")}  ${w.text}`);
  }
  writeFileSync(join(PROJ_DIR, "timed_words.txt"), lines.join("\n"), "utf-8");
  console.log(`   -> ${lines.length} words saved to projects/beyond_one_collage/timed_words.txt`);

  console.log("3) Generating tactile editorial foley SFX (eleven_text_to_sound_v3)...");
  for (const s of FOLEY_SFX) {
    try {
      const a = await client.textToSoundEffects.convert({
        text: s.text,
        modelId: "eleven_text_to_sound_v3",
        durationSeconds: s.durationSeconds,
        promptInfluence: s.promptInfluence,
      });
      await saveStream(a, join(PUBLIC_DIR, s.file));
      console.log("   -> saved", s.file);
    } catch (e) {
      console.error("   !! failed", s.file, e?.statusCode ?? "", e?.message ?? e);
    }
  }
  console.log("DONE.");
}

main().catch((err) => {
  console.error("FATAL:", err?.statusCode ?? "", err?.message ?? err);
  process.exit(1);
});
