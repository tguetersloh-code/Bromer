import { register } from "node:module";
import { parentProbes, teenProbes } from "./stress-phrases.mjs";

register("./ts-alias-loader.mjs", import.meta.url);

const { smartMatch } = await import("../src/lib/smartMatch.ts");

const modes = ["full-send", "landit", "lowkey", "broiler"];
const wrapper = /lock that in|do this now|hard truth:|short version:|real talk:|debate's closed|quick one:|what they mean|straight version|they mean|an update about|the slang was loud|they made the point in plain words|handle it now|please handle this|keep it simple|that's the plan|keep the reply short/i;

function normalize(value) {
  return String(value)
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function failuresFor(direction, message, outputs) {
  const reasons = [];
  const inn = normalize(message);
  const names = message.match(/\b[A-Z][a-z]{2,}\b/g) ?? [];
  const times = message.match(/\b(\d{1,2}(?::\d{2})?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|midnight)\b/gi) ?? [];
  const places = message.match(/\b(mall|school|practice|park|rink|airport|library|gym|denver|concert|dentist|office|fountain)\b/gi) ?? [];
  const question = /\?$/.test(message.trim()) || /^(did|do|does|can|could|is|are|what|where|when|why|who|how)\b/i.test(message.trim());
  const negated = /\b(don't|dont|never|not|cannot|can't)\b/i.test(message) || (/\bno\b/i.test(message) && !/\b(no cap|no crumbs)\b/i.test(message));

  for (const mode of modes) {
    const text = outputs[mode] ?? "";
    const out = normalize(text);
    if (!text.trim()) reasons.push(`${mode}: empty`);
    if (out === inn || (inn.split(" ").length >= 3 && ` ${out} `.includes(` ${inn} `))) {
      reasons.push(`${mode}: echo`);
    }
    if (wrapper.test(text)) reasons.push(`${mode}: wrapper`);
    if (/^(get|on) .{0,40}(done|stalling)\.?$/i.test(text.trim()) || /\b(pick clothes|walk dog)\b/i.test(text)) {
      reasons.push(`${mode}: keyword salad`);
    }
    for (const name of names) {
      if (!new RegExp(name, "i").test(text) && !/^(I|I'm|I'll|Don't|Never|Stop|Please|Can|Did|What|Where|When|Why|Who|How|Be|Text|Call|The|We|You|Your|If|Stay|Share|Check|Save|Make|Ask|Bring|Study|Fill|Wear|Park|Give|Eat|Help|Put|Take|Fold|Load|Wipe|Vacuum|Make|Come|Meet|Tell|Lock|Wash|Cover|Drink|Rest|Go|Thank|Sorry|Forgive|Apologize|Finish|Charge|Walk|Hang|Study)$/.test(name)) {
        reasons.push(`${mode}: dropped name ${name}`);
      }
    }
    for (const time of times) {
      if (!new RegExp(time.replace(":", "\\:"), "i").test(text)) reasons.push(`${mode}: dropped time ${time}`);
    }
    for (const place of places) {
      if (!new RegExp(place, "i").test(text)) reasons.push(`${mode}: dropped place ${place}`);
    }
    if (question && !/[?]/.test(text) && !/\b(asking|want|what|who|where|when|why|how|question|done|finished)\b/i.test(text)) {
      reasons.push(`${mode}: question lost`);
    }
    if (negated && !/\b(don't|dont|do not|never|not|no|cannot|can't|stop|without|avoid|off|skip|before|cutoff|don't|do not|isn't|aren't|won't|didn't)\b/i.test(text)) {
      reasons.push(`${mode}: lost negation`);
    }
  }
  const distinct = new Set(["full-send", "landit", "lowkey"].map((mode) => normalize(outputs[mode] ?? "")));
  if (distinct.size < 3) reasons.push("modes identical");
  return reasons;
}

const before = [];
for (const [direction, probes] of [
  ["parent-to-teen", parentProbes],
  ["teen-to-parent", teenProbes],
]) {
  for (const message of probes) {
    const outputs = {};
    for (const mode of modes) outputs[mode] = smartMatch(message, mode, direction).text;
    const reasons = failuresFor(direction, message, outputs);
    if (reasons.length) before.push({ direction, message, reasons, outputs });
  }
}

console.log(`probes parent=${parentProbes.length} teen=${teenProbes.length}`);
console.log(`failed phrases=${before.length}`);
const counts = new Map();
for (const item of before) {
  for (const reason of item.reasons) {
    const key = reason.replace(/: .*/, "");
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
}
console.log([...counts.entries()].sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}=${v}`).join(" "));
for (const item of before.slice(0, 40)) {
  console.log(`FAIL ${item.direction} :: ${item.message}`);
  console.log(`  ${item.reasons.join("; ")}`);
  for (const mode of modes) console.log(`  ${mode}: ${item.outputs[mode]}`);
}
