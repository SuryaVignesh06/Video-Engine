import "dotenv/config";
import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";
import { createReadStream, mkdirSync, writeFileSync } from "fs";
import { join } from "path";

const client = new ElevenLabsClient();
const clips = ["M1", "2", "M3", "M4", "M5", "M6", "Last"];

async function main() {
  const outDir = join(process.cwd(), "projects", "m_edit", "transcripts");
  mkdirSync(outDir, { recursive: true });
  const summary = [];

  for (const name of clips) {
    const audioPath = join(process.cwd(), "projects", "m_edit", "audio", `${name}.mp3`);
    console.log(`Transcribing ${name}.mp3 with scribe_v3 (tel + eng)...`);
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
    const outPath = join(outDir, `${name}.json`);
    writeFileSync(outPath, JSON.stringify(result, null, 2), "utf-8");
    summary.push({
      clip: name,
      languageCode: result.languageCode,
      text: result.text || "",
      wordCount: (result.words || []).length,
    });
    console.log(`  [${name}] (${result.languageCode}): ${result.text}`);
  }

  writeFileSync(join(outDir, "summary.json"), JSON.stringify(summary, null, 2), "utf-8");
  console.log("ALL TRANSCRIPTS SAVED ->", outDir);
}

main().catch((err) => {
  console.error("SCRIBE ERROR:", err?.statusCode ?? "", err?.message ?? err);
  process.exit(1);
});
