import "dotenv/config";
import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import { createReadStream, mkdirSync, writeFileSync } from "fs";
import { join } from "path";

const client = new ElevenLabsClient();

async function main() {
  const audioPath = join(process.cwd(), "output", "_user_edit", "speech_full.mp3");
  console.log("Transcribing with ElevenLabs scribe_v3 (Telugu + English)...");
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

  const outDir = join(process.cwd(), "projects", "user_20261105");
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "scribe_transcript.json");
  writeFileSync(outPath, JSON.stringify(result, null, 2), "utf-8");
  console.log("Saved ->", outPath);
  console.log("Language:", result.languageCode, "prob:", result.languageProbability);
  console.log("Text preview:", (result.text || "").slice(0, 600));
  console.log("Word count:", (result.words || []).length);
}

main().catch((err) => {
  console.error("SCRIBE ERROR:", err?.statusCode ?? "", err?.message ?? err);
  process.exit(1);
});
