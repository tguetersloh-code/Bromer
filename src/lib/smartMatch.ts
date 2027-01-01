import { anonymizeText } from "./anonymize";
import type { RewriteResult } from "./cringe";
import { libraryFor, type LibraryEntry } from "./library";
import type { Direction, ModeId } from "./modes";
import { composeRewrite, hasPhraseRule, isEchoRewrite, isWeakRewrite } from "./composeRewrite";
import { parentVoice, teenVoice } from "./voice";
import { renderResolvedMeaning, resolveMeaning } from "./slang";

const STOP_WORDS = new Set([
  "a",
  "an",
  "the",
  "and",
  "or",
  "but",
  "to",
  "of",
  "in",
  "on",
  "for",
  "at",
  "is",
  "are",
  "was",
  "be",
  "it",
  "this",
  "that",
  "with",
  "you",
  "your",
  "i",
  "me",
  "my",
  "we",
  "our",
  "do",
  "did",
  "does",
  "just",
  "so",
  "if",
  "then",
  "than",
  "too",
  "very",
  "can",
  "will",
  "please",
  "now",
  "get",
  "got",
  "not",
  "im",
  "dont",
  "right",
  "like",
  "really",
  "very",
  "just",
  "about",
  "some",
  "any",
  "all",
]);

const SHORTHAND: Array<[RegExp, string]> = [
  [/\brn\b/g, "right now"],
  [/\bomw\b/g, "on my way"],
  [/\bwyd\b/g, "what are you doing"],
  [/\bhw\b/g, "homework"],
  [/\bu\b/g, "you"],
  [/\bur\b/g, "your"],
  [/\bidk\b/g, "i dont know"],
  [/\btbh\b/g, "to be honest"],
  [/\bngl\b/g, "not gonna lie"],
  [/\bfr\b/g, "for real"],
  [/\bong\b/g, "on god"],
  [/\btmrw\b/g, "tomorrow"],
  [/\btmr\b/g, "tomorrow"],
  [/\bpls\b/g, "please"],
  [/\bplz\b/g, "please"],
  [/\bidc\b/g, "i dont care"],
  [/\bim\b/g, "i am"],
  [/\bdont\b/g, "do not"],
  [/\bimo\b/g, "in my opinion"],
  [/\bsmh\b/g, "shaking my head"],
  [/\btho\b/g, "though"],
  [/\bcuz\b/g, "because"],
  [/\bbc\b/g, "because"],
  [/\bppl\b/g, "people"],
  [/\bw\/\b/g, "with"],
  [/\bw\/o\b/g, "without"],
];

const CATEGORY_HINTS: Record<string, string[]> = {
  curfew: ["curfew", "home", "late", "tonight", "midnight", "come home", "staying out"],
  grades: ["grade", "homework", "assignment", "test", "quiz", "algebra", "schoolwork", "study"],
  chores: ["chore", "room", "dishes", "trash", "laundry", "clean", "sink", "mess"],
  screens: ["phone", "screen", "game", "gaming", "scroll", "dinner", "xbox", "tiktok"],
  money: ["money", "allowance", "venmo", "doordash", "cash", "buy", "shopping", "$"],
  driving: ["car", "drive", "driving", "gas", "insurance", "speed", "license"],
  friends: ["friend", "party", "sleepover", "hang", "plans", "going out"],
  attitude: ["attitude", "eye roll", "ghost", "reply", "tone", "ignore", "k."],
  morning: ["wake", "bus", "late", "school", "alarm", "morning"],
  sports: ["practice", "coach", "game", "team", "sport", "quit"],
  appearance: ["clothes", "hair", "dress", "outfit", "hoodie", "makeup", "drip", "fit", "kicks", "shoes"],
  dinner: ["dinner", "grocery", "eat", "food", "hungry", "fast food", "fridge"],
  siblings: ["sibling", "brother", "sister", "share", "borrow", "room"],
  dating: ["crush", "date", "dating", "breakup", "situationship", "boyfriend", "girlfriend"],
  future: ["college", "job", "summer", "work", "future", "application"],
  consequences: ["lie", "lying", "caught", "grounded", "consequence", "truth"],
  health: ["sleep", "shower", "doctor", "dentist", "energy drink", "sick", "hygiene"],
  family: ["holiday", "grandma", "relative", "vacation", "family", "thanksgiving"],
  rides: ["ride", "pick", "pickup", "lunch", "forgot", "gear", "school"],
  social: ["tiktok", "snap", "streak", "instagram", "post", "story", "social"],
};

type IndexedEntry = {
  entry: LibraryEntry;
  normalized: string;
  tokens: string[];
  tokenSet: Set<string>;
  bigrams: Set<string>;
};

type DirectionIndex = {
  entries: IndexedEntry[];
  idf: Map<string, number>;
};

const INDEX: Partial<Record<Direction, DirectionIndex>> = {};

export function normalizeText(input: string): string {
  let text = input.toLowerCase().normalize("NFKD");
  text = text.replace(/['’]/g, "");
  for (const [pattern, replacement] of SHORTHAND) {
    text = text.replace(pattern, replacement);
  }
  return text
    .replace(/[^a-z0-9$\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokensOf(normalized: string): string[] {
  return normalized.split(" ").filter((token) => token && !STOP_WORDS.has(token));
}

function bigramsOf(normalized: string): Set<string> {
  const compact = normalized.replace(/\s+/g, " ");
  const grams = new Set<string>();
  for (let i = 0; i < compact.length - 1; i += 1) {
    grams.add(compact.slice(i, i + 2));
  }
  const words = compact.split(" ").filter(Boolean);
  for (let i = 0; i < words.length - 1; i += 1) {
    grams.add(`${words[i]} ${words[i + 1]}`);
  }
  return grams;
}

function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let overlap = 0;
  for (const item of a) {
    if (b.has(item)) overlap += 1;
  }
  return overlap / (a.size + b.size - overlap);
}

function getIndex(direction: Direction): DirectionIndex {
  const cached = INDEX[direction];
  if (cached) return cached;

  const entries = libraryFor(direction).map((entry) => {
    const normalized = normalizeText(entry.input);
    const tokens = tokensOf(
      `${normalized} ${entry.keywords.join(" ")} ${entry.tags.join(" ")} ${entry.category}`,
    );
    return {
      entry,
      normalized,
      tokens,
      tokenSet: new Set(tokens),
      bigrams: bigramsOf(normalized),
    };
  });

  const df = new Map<string, number>();
  for (const item of entries) {
    for (const token of item.tokenSet) {
      df.set(token, (df.get(token) ?? 0) + 1);
    }
  }
  const idf = new Map<string, number>();
  const total = Math.max(entries.length, 1);
  for (const [token, count] of df) {
    idf.set(token, Math.log((total + 1) / (count + 1)) + 1);
  }

  const built = { entries, idf };
  INDEX[direction] = built;
  return built;
}

function classifyCategory(normalized: string): string | null {
  let best: string | null = null;
  let bestScore = 0;
  for (const [category, hints] of Object.entries(CATEGORY_HINTS)) {
    let score = 0;
    for (const hint of hints) {
      if (normalized.includes(hint)) score += hint.includes(" ") ? 2 : 1;
    }
    if (score > bestScore) {
      bestScore = score;
      best = category;
    }
  }
  return bestScore > 0 ? best : null;
}

function rareTokenBoost(
  queryTokens: string[],
  entry: IndexedEntry,
  idf: Map<string, number>,
): number {
  const rare = [...new Set(queryTokens)].filter((token) => (idf.get(token) ?? 1.6) >= 2.4);
  if (rare.length === 0) return 0;
  const hits = rare.filter((token) => entry.tokenSet.has(token)).length;
  return hits / rare.length;
}

function tfidfOverlap(
  queryTokens: string[],
  entry: IndexedEntry,
  idf: Map<string, number>,
): number {
  if (queryTokens.length === 0) return 0;
  let score = 0;
  let possible = 0;
  const seen = new Set<string>();
  for (const token of queryTokens) {
    if (seen.has(token)) continue;
    seen.add(token);
    const weight = idf.get(token) ?? 1.4;
    possible += weight;
    if (entry.tokenSet.has(token)) score += weight;
  }
  return possible === 0 ? 0 : score / possible;
}

function extractDetails(input: string): string[] {
  const details: string[] = [];
  const money = input.match(/\$\d+(?:\.\d{1,2})?/g) ?? [];
  const times = input.match(/\b\d{1,2}(?::\d{2})?\s?(?:am|pm)\b/gi) ?? [];
  const classes =
    input.match(
      /\b(algebra|geometry|biology|chemistry|history|english|spanish|calculus|physics|precalc)\b/gi,
    ) ?? [];
  for (const item of [...money, ...times, ...classes]) {
    const clean = item.trim();
    if (clean && !details.includes(clean)) details.push(clean);
  }
  return details;
}

function preserveDetails(input: string, rewrite: string): string {
  const missing = extractDetails(input).filter(
    (detail) => !rewrite.toLowerCase().includes(detail.toLowerCase()),
  );
  if (missing.length === 0) return rewrite;
  const safe = missing.filter((detail) => anonymizeText(detail) === detail);
  if (safe.length === 0) return rewrite;
  const clause = safe.join(", ");
  if (/[.!?]$/.test(rewrite)) {
    return `${rewrite.slice(0, -1)}. They also named ${clause}.`;
  }
  return `${rewrite}. They also named ${clause}.`;
}

function scoreEntry(
  queryNormalized: string,
  queryTokens: string[],
  queryBigrams: Set<string>,
  category: string | null,
  item: IndexedEntry,
  idf: Map<string, number>,
): number {
  if (item.normalized === queryNormalized) return 1000;

  const exactish =
    item.normalized.includes(queryNormalized) || queryNormalized.includes(item.normalized)
      ? 0.28
      : 0;
  const overlap = tfidfOverlap(queryTokens, item, idf);
  const fuzzy = jaccard(queryBigrams, item.bigrams);
  const rare = rareTokenBoost(queryTokens, item, idf);
  const categoryBoost = category && item.entry.category === category ? 0.22 : 0;
  const keywordBoost = item.entry.keywords.some((keyword) =>
    queryNormalized.includes(normalizeText(keyword)),
  )
    ? 0.08
    : 0;

  return overlap * 0.4 + fuzzy * 0.22 + rare * 0.38 + exactish + categoryBoost + keywordBoost;
}

export function smartMatch(
  message: string,
  mode: ModeId,
  direction: Direction = "parent-to-teen",
): RewriteResult {
  const index = getIndex(direction);
  const queryNormalized = normalizeText(message);
  const queryTokens = tokensOf(queryNormalized);
  const queryBigrams = bigramsOf(queryNormalized);
  const category = classifyCategory(queryNormalized);

  let best = index.entries[0];
  let bestScore = -1;
  for (const item of index.entries) {
    const score = scoreEntry(
      queryNormalized,
      queryTokens,
      queryBigrams,
      category,
      item,
      index.idf,
    );
    if (score > bestScore) {
      best = item;
      bestScore = score;
    }
  }

  const resolved = resolveMeaning(message, direction);
  const exact = Boolean(best && best.normalized === queryNormalized);
  const nearExact = Boolean(best && isNearExactMatch(queryNormalized, queryTokens, best));

  let result: RewriteResult;
  if (hasPhraseRule(message, direction)) {
    result = composeRewrite(message, mode, direction);
  } else if (exact && best) {
    const chosen = best.entry.modes[mode] ?? best.entry.modes["full-send"];
    result = {
      text: flavorLibrary(best.entry, mode, chosen?.text || "Say the real thing, then do the real thing."),
      cringeScore: chosen?.cringeScore ?? 40,
      cringeVerdict: chosen?.cringeVerdict ?? "Lethal dad swagger",
    };
  } else if (resolved?.confident) {
    result = renderResolvedMeaning(resolved, mode, direction, message);
  } else if (resolved && !resolved.confident) {
    result = renderResolvedMeaning(resolved, mode, direction, message);
  } else if (nearExact && best) {
    const chosen = best.entry.modes[mode] ?? best.entry.modes["full-send"];
    result = {
      text: flavorLibrary(best.entry, mode, chosen?.text || "Say the real thing, then do the real thing."),
      cringeScore: chosen?.cringeScore ?? 40,
      cringeVerdict: chosen?.cringeVerdict ?? "Lethal dad swagger",
    };
  } else if (resolved) {
    result = renderResolvedMeaning(resolved, mode, direction, message);
  } else {
    result = composeRewrite(message, mode, direction);
  }

  let text = preserveDetails(message, unwrapRewrite(result.text));
  if ((isEchoRewrite(message, text) || isWeakRewrite(message, text)) && resolved && !hasPhraseRule(message, direction)) {
    result = renderResolvedMeaning(resolved, mode, direction, message);
    text = preserveDetails(message, unwrapRewrite(result.text));
  }
  if (isEchoRewrite(message, text) || isWeakRewrite(message, text)) {
    result = composeRewrite(message, mode, direction);
    text = preserveDetails(message, unwrapRewrite(result.text));
  }
  if (isEchoRewrite(message, text) || isWeakRewrite(message, text)) {
    result = composeRewrite(message, mode, direction);
    text = result.text;
    if (isWeakRewrite(message, text)) {
      const cleaned = text.replace(/\bhandle it\b/gi, "take care of it").replace(/[.!?]+$/, "");
      if (!/cold is not a personality|walking itself|sitting in the room with you|without a costume|begging for mercy|screen door|plain reading|right now/i.test(text)) {
        text = direction === "teen-to-parent" ? teenVoice(cleaned, message, mode) : parentVoice(cleaned, message, mode);
      }
    }
  }
  return {
    text,
    cringeScore: result.cringeScore,
    cringeVerdict: result.cringeVerdict,
    anonymizedOriginal: anonymizeText(message),
    anonymizedRewrite: anonymizeText(text),
  };
}

function flavorLibrary(entry: { modes: Record<string, { text: string }> }, mode: ModeId, text: string): string {
  const trio = ["full-send", "landit", "lowkey"].map((item) =>
    unwrapRewrite(entry.modes[item]?.text ?? "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim(),
  );
  if (new Set(trio).size === 3) return text;
  if (/whole thing|without a costume|Look,|The reminder stands|full stop|No encore/i.test(text)) return text;
  const clean = unwrapRewrite(text).replace(/[.!?]+$/, "");
  if (mode === "lowkey") {
    const shortened = clean.replace(/^Don't /i, "Please don't ").replace(/^If /i, "When ").replace(/^Take /i, "Bring ").replace(/^They are /i, "They're ").replace(/^They /i, "They still ").replace(/^That /i, "That still ");
    return `${shortened === clean ? clean.replace(/^They /, "They're ") : shortened}.`;
  }
  if (mode === "full-send") return clean.startsWith("They") ? `${clean}, really.` : `Go ${clean.charAt(0).toLowerCase()}${clean.slice(1)}.`;
  if (mode === "broiler") return /^Skip /i.test(clean) ? `${clean.replace(/^Skip /i, "Do not ")}.` : clean.startsWith("They") ? `${clean}, honestly.` : `${clean}.`;
  return text;
}

function unwrapRewrite(text: string): string {
  return text
    .replace(/^(real talk|short version|what they mean|straight version|blunt read|reality check|hard truth|quick one):\s*/i, "")
    .replace(/\s*(that's the plan|keep it simple|keep the reply short|debate's closed|whenever you're ready|that's the move|the excuses already lost)\.?$/i, "")
    .replace(/\s*The slang was doing parkour\.\s*The meaning was sitting still\.?/gi, "")
    .replace(/\.\s*debate's closed\.?$/i, ".")
    .trim();
}

function contentTokens(tokens: string[]): string[] {
  return [...new Set(tokens.filter((token) => token.length > 2 && !STOP_WORDS.has(token)))];
}

function isNearExactMatch(
  queryNormalized: string,
  queryTokens: string[],
  item: IndexedEntry,
): boolean {
  if (item.normalized === queryNormalized) return true;
  const queryContent = contentTokens(queryTokens);
  const entryContent = contentTokens(tokensOf(item.normalized));
  if (queryContent.length === 0 || entryContent.length === 0) return false;

  const entrySet = new Set(entryContent);
  const shared = queryContent.filter((token) => entrySet.has(token));
  const queryCoverage = shared.length / queryContent.length;
  const entryCoverage = shared.length / entryContent.length;
  const fuzzy = jaccard(bigramsOf(queryNormalized), item.bigrams);

  if (shared.length >= 2 && queryCoverage >= 0.66 && entryCoverage >= 0.6) return true;
  if (fuzzy >= 0.72 && shared.length >= 2 && queryCoverage >= 0.6) return true;
  if (
    shared.length === 1 &&
    queryCoverage === 1 &&
    shared[0] !== undefined &&
    shared[0].length >= 5 &&
    item.entry.category === classifyCategory(queryNormalized)
  ) {
    return true;
  }
  return false;
}

