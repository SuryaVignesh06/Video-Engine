import "dotenv/config";
import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import { createReadStream, mkdirSync, writeFileSync } from "fs";
import { join } from "path";

const client = new ElevenLabsClient();

async function main() {
  const audioPath = join(process.cwd(), "output", "_edit2", "speech_full.mp3");
  console.log("Transcribing 20261108_150556 with ElevenLabs scribe_v3 (Telugu + English)...");
  const result = await client.speechToText.convert({
    file: createReadStream(audioPath),
    modelId: "scribe_v3",
    timestampsGranularity: "word",
    languageCode: "tel",
    requestOptions: {
      additionalBodyParameters: {
        secondary_language_codes: ["eng"],
      },
    },
  });

  const outDir = join(process.cwd(), "projects", "edit2_diwali_movie");
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "scribe_transcript.json");
  writeFileSync(outPath, JSON.stringify(result, null, 2), "utf-8");

  // Also dump readable timestamped words file for accurate EDL cutting
  const lines = [];
  for (const w of result.words || []) {
    if (w.type === "spacing") continue;
    lines.push(`${Number(w.start).toFixed(2).padStart(6, " ")} -> ${Number(w.end).toFixed(2).padStart(6, " ")}  ${w.text}`);
  }
  const dumpPath = join(outDir, "timed_words.txt");
  writeFileSync(dumpPath, lines.join("\n"), "utf-8");

  console.log("Saved ->", outPath);
  console.log("Language:", result.languageCode, "prob:", result.languageProbability);
  console.log("Word entries:", lines.length);
  console.log("Text preview:", (result.text || "").slice(0, 600));
}

main().catch((err) => {
  console.error("SCRIBE ERROR:", err?.statusCode ?? "", err?.message ?? err);
  process.exit(1);
});
