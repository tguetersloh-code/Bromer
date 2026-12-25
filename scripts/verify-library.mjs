import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const modes = ["full-send", "landit", "lowkey", "broiler"];
const banned = [/no ted talk/i, /that's the ask/i, /saying it once/i, /lock in\. we're good/i];

function load(name) {
  return JSON.parse(readFileSync(join(root, "src", "data", name), "utf8"));
}

function assertLibrary(entries, direction) {
  if (entries.length !== 1000) {
    throw new Error(`${direction} count is ${entries.length}, expected 1000`);
  }
  const seen = new Set();
  const categories = new Set();
  for (const entry of entries) {
    if (entry.direction !== direction) throw new Error(`Wrong direction on ${entry.id}`);
    const key = entry.input.trim().toLowerCase();
    if (!key) throw new Error(`Empty input on ${entry.id}`);
    if (seen.has(key)) throw new Error(`Duplicate ${direction} input: ${entry.input}`);
    seen.add(key);
    categories.add(entry.category);
    if (!entry.keywords?.length || !entry.tags?.length) {
      throw new Error(`Missing keywords/tags on ${entry.id}`);
    }
    for (const mode of modes) {
      const rewrite = entry.modes?.[mode];
      const text = rewrite?.text?.trim() ?? "";
      if (!text) throw new Error(`Empty ${mode} text on ${entry.id}`);
      if (text.toLowerCase() === key) throw new Error(`Echoed input on ${entry.id} ${mode}`);
      if (banned.some((pattern) => pattern.test(text))) {
        throw new Error(`Banned fallback tag on ${entry.id} ${mode}`);
      }
      if (typeof rewrite.cringeScore !== "number" || rewrite.cringeScore < 0 || rewrite.cringeScore > 100) {
        throw new Error(`Bad cringeScore on ${entry.id} ${mode}`);
      }
      if (!rewrite.cringeVerdict?.trim()) throw new Error(`Empty verdict on ${entry.id} ${mode}`);
    }
  }
  if (categories.size < 20) {
    throw new Error(`${direction} has ${categories.size} categories, expected 20+`);
  }
}

const parent = load("parent-to-teen.json");
const teen = load("teen-to-parent.json");
assertLibrary(parent, "parent-to-teen");
assertLibrary(teen, "teen-to-parent");

const cases = [
  { direction: "parent-to-teen", mode: "full-send", message: "Be home by 10 tonight and text me." },
  { direction: "parent-to-teen", mode: "landit", message: "Your algebra grade dropped agian." },
  { direction: "parent-to-teen", mode: "lowkey", message: "pls do the dishes rn" },
  { direction: "parent-to-teen", mode: "broiler", message: "Put the phone down and go to sleep already." },
  { direction: "parent-to-teen", mode: "full-send", message: "Can you Venmo me is not happening. Make a budget." },
  { direction: "parent-to-teen", mode: "landit", message: "Fill the tank before you bring the car bak." },
  { direction: "teen-to-parent", mode: "full-send", message: "omw home rn dont freak out" },
  { direction: "teen-to-parent", mode: "landit", message: "the test cooked me ngl" },
  { direction: "teen-to-parent", mode: "lowkey", message: "idc im not doing dishes rn" },
  { direction: "teen-to-parent", mode: "broiler", message: "can i get $40 for doordash fr" },
  { direction: "teen-to-parent", mode: "full-send", message: "wyd later can u pick me up" },
  { direction: "teen-to-parent", mode: "landit", message: "coach benched me for no reson" },
];

const base = process.env.BROMER_URL || "http://127.0.0.1:3000";

async function runCases() {
  for (const testCase of cases) {
    const started = Date.now();
    const response = await fetch(`${base}/api/rewrite`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(testCase),
    });
    const data = await response.json();
    const elapsed = Date.now() - started;
    if (!response.ok || !data.text) {
      throw new Error(`Rewrite failed for "${testCase.message}": ${data.error || response.status}`);
    }
    const text = String(data.text);
    if (text.trim().toLowerCase() === testCase.message.trim().toLowerCase()) {
      throw new Error(`Echoed custom input: ${testCase.message}`);
    }
    if (banned.some((pattern) => pattern.test(text))) {
      throw new Error(`Banned tag in custom rewrite: ${text}`);
    }
    if (typeof data.cringeScore !== "number" || !data.cringeVerdict) {
      throw new Error(`Missing meter fields for "${testCase.message}"`);
    }
    console.log(
      `[${elapsed}ms] ${testCase.direction} ${testCase.mode} :: ${testCase.message} => ${text}`,
    );
  }
}

await runCases();
console.log("Library verification passed: 1000 + 1000 unique entries and 12 custom rewrites.");
