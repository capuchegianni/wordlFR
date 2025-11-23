import fs from "fs";
import path from "path";
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function normalizeWord(w) {
  return w
    .trim()
    .toLowerCase()
    .replace(/æ|œ/g, (m) => (m === "æ" ? "ae" : "oe"))
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "");
}


export function loadFiveLetterWords() {
  const filePath = path.join(__dirname, "index.dic");
  const raw = fs.readFileSync(filePath, "utf8");

  const words = raw
    .split("\n")
    .map(line => line.split("/")[0])                    // remove flags
    .filter(w => /^[a-zàâçéèêëîïôûùüÿœæ]+$/.test(w))    // only letters
    .map(w => normalizeWord(w))                         // normalize (remove accents and double letters)
    .filter(w => w.length === 5);                       // only 5 letters

  return [...new Set(words)];
}

const words = loadFiveLetterWords();

fs.writeFileSync("./client/words.json", JSON.stringify(words, null, 2), "utf8");
console.log(`Generated words.json with ${words.length} words.`);