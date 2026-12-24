// Day-1 first test from PLAN.md: Document AI reads the lesson crops (pass: at least 5 of 6 words),
// and Bulbul says the six words plus the unseen word for you to listen to.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { readBoard, sayWord, hearWord } from "../sarvam.mjs";

if (!process.env.SARVAM_API_KEY) {
  console.error("SARVAM_API_KEY is not set. Set it in this shell, then run npm test again.");
  process.exit(2);
}

const here = dirname(fileURLToPath(import.meta.url));
const cropDir = join(here, "..", "photos", "crops");
const outDir = join(here, "..", "out");
mkdirSync(outDir, { recursive: true });

const lessons = [
  ["lesson1-bakery.jpg", "ಬೇಕರಿ"],
  ["lesson2-coffee.jpg", "ಕಾಫಿ"],
  ["lesson3-tea.jpg", "ಟೀ"],
  ["lesson4-hotel.jpg", "ಹೋಟೆಲ್"],
  ["lesson5-medicals.jpg", "ಮೆಡಿಕಲ್ಸ್"],
  ["lesson6-bengaluru.jpg", "ಬೆಂಗಳೂರು"],
];
const unseen = "ಮಿಲಿಟರಿ";

// Compare in Unicode NFC, without the danda, question marks and spaces, as the day-1 notes say.
const norm = (s) => s.normalize("NFC").replace(/[।?\s]/g, "");

// Every string value in the results JSON, joined.
function allText(v) {
  if (typeof v === "string") return v;
  if (Array.isArray(v)) return v.map(allText).join("\n");
  if (v && typeof v === "object") return Object.values(v).map(allText).join("\n");
  return "";
}

let found = 0;
for (const [file, word] of lessons) {
  const results = await readBoard(readFileSync(join(cropDir, file)), file);
  const raw = allText(results);
  writeFileSync(join(outDir, `ocr-${file}.txt`), raw);
  const ok = norm(raw).includes(norm(word));
  if (ok) found++;
  const got = raw.replace(/\s+/g, " ").slice(0, 120);
  console.log(`${ok ? "PASS" : "MISS"}  ${file}  expected ${word}${ok ? "" : `  got: ${got}`}`);
}
console.log(`Document AI: ${found} of 6 words found. Pass mark is 5.`);

const words = [...lessons.map(([, w]) => w), unseen];
for (let i = 0; i < words.length; i++) {
  writeFileSync(join(outDir, `say-${i + 1}.wav`), await sayWord(words[i]));
}
console.log(`Bulbul: wrote ${words.length} WAV files to out/ for you to listen to.`);

const heard = await hearWord(readFileSync(join(outDir, "say-1.wav")), "say-1.wav");
console.log(`Saaras: heard say-1.wav as "${heard}" (no pass mark; a check that the call works).`);

process.exitCode = found >= 5 ? 0 : 1;
