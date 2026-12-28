import type { RewriteResult } from "./cringe";
import type { Direction, ModeId } from "./modes";
import { teenVoice } from "./voice";

export type SlangEntry = {
  term: string;
  meaning: string;
  tags: string[];
};

export const SLANG_LEXICON: SlangEntry[] = [
  { term: "drip", meaning: "outfit or personal style", tags: ["style"] },
  { term: "fit", meaning: "outfit", tags: ["style"] },
  { term: "fit check", meaning: "showing off an outfit", tags: ["style"] },
  { term: "kicks", meaning: "shoes", tags: ["style"] },
  { term: "whip", meaning: "car", tags: ["driving"] },
  { term: "cut", meaning: "haircut", tags: ["style"] },
  { term: "fade", meaning: "haircut", tags: ["style"] },
  { term: "fire", meaning: "excellent", tags: ["compliment"] },
  { term: "gas", meaning: "excellent", tags: ["compliment"] },
  { term: "heat", meaning: "excellent or impressive", tags: ["compliment"] },
  { term: "clean", meaning: "sharp or well put together", tags: ["compliment", "style"] },
  { term: "fresh", meaning: "stylish or new-looking", tags: ["compliment", "style"] },
  { term: "sick", meaning: "awesome", tags: ["compliment"] },
  { term: "dope", meaning: "awesome", tags: ["compliment"] },
  { term: "lit", meaning: "exciting or excellent", tags: ["compliment"] },
  { term: "goated", meaning: "the greatest", tags: ["compliment"] },
  { term: "goat", meaning: "greatest of all time", tags: ["compliment"] },
  { term: "bussin", meaning: "really good, especially food", tags: ["compliment"] },
  { term: "bussing", meaning: "really good", tags: ["compliment"] },
  { term: "slaps", meaning: "is excellent", tags: ["compliment"] },
  { term: "valid", meaning: "fair or acceptable", tags: ["compliment"] },
  { term: "ate", meaning: "did extremely well", tags: ["compliment"] },
  { term: "slay", meaning: "did extremely well", tags: ["compliment"] },
  { term: "slayed", meaning: "did extremely well", tags: ["compliment"] },
  { term: "hits different", meaning: "feels especially good", tags: ["compliment"] },
  { term: "tough", meaning: "impressive", tags: ["compliment"] },
  { term: "hard", meaning: "impressive", tags: ["compliment"] },
  { term: "tight", meaning: "awesome or sharp, depending on context", tags: ["compliment"] },
  { term: "mid", meaning: "mediocre", tags: ["negative"] },
  { term: "cooked", meaning: "in trouble or done for", tags: ["negative"] },
  { term: "chalked", meaning: "ruined or done for", tags: ["negative"] },
  { term: "washed", meaning: "past their prime or done", tags: ["negative"] },
  { term: "sus", meaning: "suspicious", tags: ["negative"] },
  { term: "cap", meaning: "a lie", tags: ["negative"] },
  { term: "capping", meaning: "lying", tags: ["negative"] },
  { term: "no cap", meaning: "seriously, not lying", tags: ["emphasis"] },
  { term: "fr", meaning: "for real", tags: ["emphasis"] },
  { term: "fr fr", meaning: "for real", tags: ["emphasis"] },
  { term: "ong", meaning: "on god, seriously", tags: ["emphasis"] },
  { term: "deadass", meaning: "seriously", tags: ["emphasis"] },
  { term: "bet", meaning: "deal or sounds good", tags: ["agree"] },
  { term: "say less", meaning: "understood, no more explanation needed", tags: ["agree"] },
  { term: "aight", meaning: "alright", tags: ["agree"] },
  { term: "rizz", meaning: "charm or flirting skill", tags: ["dating"] },
  { term: "aura", meaning: "coolness or reputation", tags: ["social"] },
  { term: "delulu", meaning: "delusional", tags: ["negative"] },
  { term: "yapping", meaning: "talking too much", tags: ["attitude"] },
  { term: "yap", meaning: "talk too much", tags: ["attitude"] },
  { term: "tweaking", meaning: "overreacting or acting irrational", tags: ["reaction"] },
  { term: "tweak", meaning: "overreact", tags: ["reaction"] },
  { term: "crash out", meaning: "lose control or freak out", tags: ["reaction"] },
  { term: "crashout", meaning: "a freak-out", tags: ["reaction"] },
  { term: "locked in", meaning: "fully focused", tags: ["focus"] },
  { term: "lock in", meaning: "focus", tags: ["focus"] },
  { term: "fumbled", meaning: "messed up an opportunity", tags: ["negative"] },
  { term: "fumble", meaning: "mess up an opportunity", tags: ["negative"] },
  { term: "ghosted", meaning: "ignored or stopped replying", tags: ["social"] },
  { term: "ghosting", meaning: "ignoring someone", tags: ["social"] },
  { term: "glazed", meaning: "overpraised", tags: ["social"] },
  { term: "glazing", meaning: "overpraising or sucking up", tags: ["social"] },
  { term: "opp", meaning: "rival or enemy", tags: ["social"] },
  { term: "opps", meaning: "rivals", tags: ["social"] },
  { term: "ick", meaning: "instant turn-off", tags: ["dating"] },
  { term: "situationship", meaning: "undefined dating arrangement", tags: ["dating"] },
  { term: "npc", meaning: "acting robotic or oblivious", tags: ["social"] },
  { term: "main character", meaning: "acting like the center of attention", tags: ["social"] },
  { term: "touch grass", meaning: "go outside and get off the internet", tags: ["social"] },
  { term: "motion", meaning: "momentum or success", tags: ["social"] },
  { term: "standing on business", meaning: "handling responsibilities seriously", tags: ["focus"] },
  { term: "l", meaning: "a loss or fail", tags: ["negative"] },
  { term: "w", meaning: "a win", tags: ["compliment"] },
  { term: "ratio", meaning: "got outvoted or roasted", tags: ["social"] },
  { term: "ratioed", meaning: "got roasted in replies", tags: ["social"] },
  { term: "ngl", meaning: "not gonna lie", tags: ["emphasis"] },
  { term: "tbh", meaning: "to be honest", tags: ["emphasis"] },
  { term: "idk", meaning: "I do not know", tags: ["everyday"] },
  { term: "idc", meaning: "I do not care", tags: ["attitude"] },
  { term: "imo", meaning: "in my opinion", tags: ["everyday"] },
  { term: "smh", meaning: "disappointed or disapproving", tags: ["reaction"] },
  { term: "bruh", meaning: "disbelief or frustration", tags: ["reaction"] },
  { term: "bro", meaning: "friend, or a reaction word", tags: ["everyday"] },
  { term: "lowkey", meaning: "kind of or quietly", tags: ["emphasis"] },
  { term: "highkey", meaning: "really or openly", tags: ["emphasis"] },
  { term: "finna", meaning: "going to", tags: ["everyday"] },
  { term: "tryna", meaning: "trying to", tags: ["everyday"] },
  { term: "gonna", meaning: "going to", tags: ["everyday"] },
  { term: "wanna", meaning: "want to", tags: ["everyday"] },
  { term: "hella", meaning: "very", tags: ["emphasis"] },
  { term: "mad", meaning: "very, when used as an intensifier", tags: ["emphasis"] },
  { term: "type shi", meaning: "that kind of thing", tags: ["everyday"] },
  { term: "it's giving", meaning: "it resembles or comes across as", tags: ["reaction"] },
  { term: "its giving", meaning: "it resembles or comes across as", tags: ["reaction"] },
  { term: "vibe", meaning: "mood or feeling", tags: ["everyday"] },
  { term: "vibes", meaning: "mood or atmosphere", tags: ["everyday"] },
  { term: "salty", meaning: "bitter or annoyed", tags: ["reaction"] },
  { term: "pressed", meaning: "upset or bothered", tags: ["reaction"] },
  { term: " extra", meaning: "over the top", tags: ["reaction"] },
  { term: "extra", meaning: "over the top", tags: ["reaction"] },
  { term: "basic", meaning: "unoriginal", tags: ["negative"] },
  { term: "cheugy", meaning: "trying too hard or outdated", tags: ["negative"] },
  { term: "simp", meaning: "trying too hard to impress someone", tags: ["dating"] },
  { term: "simping", meaning: "trying too hard to impress someone", tags: ["dating"] },
  { term: "thirsty", meaning: "desperate for attention", tags: ["dating"] },
  { term: "flex", meaning: "show off", tags: ["social"] },
  { term: "flexing", meaning: "showing off", tags: ["social"] },
  { term: "clout", meaning: "online fame or influence", tags: ["social"] },
  { term: "receipts", meaning: "proof", tags: ["everyday"] },
  { term: "tea", meaning: "gossip", tags: ["social"] },
  { term: "spill the tea", meaning: "share the gossip", tags: ["social"] },
  { term: "shade", meaning: "a subtle insult", tags: ["social"] },
  { term: "left me on read", meaning: "saw the message and did not reply", tags: ["social"] },
  { term: "on read", meaning: "saw the message and did not reply", tags: ["social"] },
  { term: "read", meaning: "a sharp insult", tags: ["social"] },
  { term: "gyatt", meaning: "a loud reaction to someone's looks", tags: ["reaction"] },
  { term: "skibidi", meaning: "meme slang that can mean cool or weird", tags: ["reaction"] },
  { term: "fanum tax", meaning: "taking a bite of someone else's food", tags: ["social"] },
  { term: "sigma", meaning: "a lone wolf or independent person", tags: ["social"] },
  { term: "snatched", meaning: "looking excellent", tags: ["style"] },
  { term: "glow up", meaning: "a big improvement in looks or life", tags: ["style"] },
  { term: "glow-up", meaning: "a big improvement", tags: ["style"] },
  { term: "drip check", meaning: "outfit check", tags: ["style"] },
  { term: "steeze", meaning: "style with ease", tags: ["style"] },
  { term: "sauce", meaning: "style or swagger", tags: ["style"] },
  { term: "drippy", meaning: "stylish", tags: ["style"] },
  { term: "fly", meaning: "stylish", tags: ["style"] },
  { term: "fresh fit", meaning: "sharp outfit", tags: ["style"] },
  { term: "ice", meaning: "jewelry", tags: ["style"] },
  { term: "iced out", meaning: "covered in jewelry", tags: ["style"] },
  { term: "chains", meaning: "necklaces", tags: ["style"] },
  { term: "hoodie", meaning: "hooded sweatshirt", tags: ["style"] },
  { term: "jordans", meaning: "Jordan sneakers", tags: ["style"] },
  { term: "js", meaning: "Jordans or just", tags: ["style"] },
  { term: "kicks on", meaning: "wearing the shoes", tags: ["style"] },
  { term: "whippin", meaning: "driving the car", tags: ["driving"] },
  { term: "whip game", meaning: "car situation", tags: ["driving"] },
  { term: "whip is clean", meaning: "the car looks sharp", tags: ["driving", "style"] },
  { term: "bag", meaning: "money", tags: ["money"] },
  { term: "bands", meaning: "money", tags: ["money"] },
  { term: "rack", meaning: "a thousand dollars", tags: ["money"] },
  { term: "broke", meaning: "out of money", tags: ["money"] },
  { term: "bread", meaning: "money", tags: ["money"] },
  { term: "guap", meaning: "money", tags: ["money"] },
  { term: "secure the bag", meaning: "get the money", tags: ["money"] },
  { term: "flex on", meaning: "show off to", tags: ["social"] },
  { term: "no printer", meaning: "not endlessly rich", tags: ["money"] },
  { term: "rent free", meaning: "stuck in someone's mind", tags: ["social"] },
  { term: "living rent free", meaning: "stuck in someone's mind", tags: ["social"] },
  { term: "understood the assignment", meaning: "did exactly what was needed", tags: ["compliment"] },
  { term: "understood assignment", meaning: "did exactly what was needed", tags: ["compliment"] },
  { term: "main character energy", meaning: "acting like the star of the scene", tags: ["social"] },
  { term: "side eye", meaning: "skeptical look", tags: ["reaction"] },
  { term: "side-eye", meaning: "skeptical look", tags: ["reaction"] },
  { term: "caught in 4k", meaning: "caught with clear proof", tags: ["consequences"] },
  { term: "caught in 4k.", meaning: "caught with clear proof", tags: ["consequences"] },
  { term: "no shot", meaning: "no chance", tags: ["negative"] },
  { term: "down bad", meaning: "in a rough or desperate state", tags: ["negative"] },
  { term: "down horrendous", meaning: "in a very rough state", tags: ["negative"] },
  { term: "it's over", meaning: "the situation is finished", tags: ["negative"] },
  { term: "we take those", meaning: "we'll accept the win", tags: ["compliment"] },
  { term: "lets go", meaning: "excitement", tags: ["reaction"] },
  { term: "let's go", meaning: "excitement", tags: ["reaction"] },
  { term: "sheesh", meaning: "impressed reaction", tags: ["reaction"] },
  { term: "yeet", meaning: "throw or an excited shout", tags: ["reaction"] },
  { term: "oof", meaning: "that hurt or went badly", tags: ["reaction"] },
  { term: "yikes", meaning: "awkward or bad", tags: ["reaction"] },
  { term: "big yikes", meaning: "very awkward", tags: ["reaction"] },
  { term: "mood", meaning: "relatable feeling", tags: ["reaction"] },
  { term: "same", meaning: "I feel that too", tags: ["agree"] },
  { term: "facts", meaning: "that's true", tags: ["agree"] },
  { term: "periodt", meaning: "end of discussion", tags: ["emphasis"] },
  { term: "period", meaning: "end of discussion", tags: ["emphasis"] },
  { term: "and i oop", meaning: "surprised reaction", tags: ["reaction"] },
  { term: "sksksk", meaning: "laughing or excited", tags: ["reaction"] },
  { term: "lol", meaning: "laughing", tags: ["reaction"] },
  { term: "lmao", meaning: "laughing hard", tags: ["reaction"] },
  { term: "lmfao", meaning: "laughing hard", tags: ["reaction"] },
  { term: "rofl", meaning: "laughing hard", tags: ["reaction"] },
  { term: "ily", meaning: "I love you", tags: ["everyday"] },
  { term: "ily2", meaning: "I love you too", tags: ["everyday"] },
  { term: "wyd", meaning: "what are you doing", tags: ["everyday"] },
  { term: "wya", meaning: "where are you", tags: ["everyday"] },
  { term: "hmu", meaning: "contact me", tags: ["everyday"] },
  { term: "omw", meaning: "on my way", tags: ["rides"] },
  { term: "otw", meaning: "on the way", tags: ["rides"] },
  { term: "rn", meaning: "right now", tags: ["everyday"] },
  { term: "tmrw", meaning: "tomorrow", tags: ["everyday"] },
  { term: "tmr", meaning: "tomorrow", tags: ["everyday"] },
  { term: "ttyl", meaning: "talk to you later", tags: ["everyday"] },
  { term: "brb", meaning: "be right back", tags: ["everyday"] },
  { term: "gtg", meaning: "got to go", tags: ["everyday"] },
  { term: "g2g", meaning: "got to go", tags: ["everyday"] },
  { term: "idgaf", meaning: "I do not care", tags: ["attitude"] },
  { term: "istg", meaning: "I swear", tags: ["emphasis"] },
  { term: "imo.", meaning: "in my opinion", tags: ["everyday"] },
  { term: "nvm", meaning: "never mind", tags: ["everyday"] },
  { term: "jk", meaning: "just kidding", tags: ["everyday"] },
  { term: "jk.", meaning: "just kidding", tags: ["everyday"] },
  { term: "ofc", meaning: "of course", tags: ["agree"] },
  { term: "ikr", meaning: "I know, right", tags: ["agree"] },
  { term: "imo tbh", meaning: "in my honest opinion", tags: ["everyday"] },
  { term: "bestie", meaning: "close friend", tags: ["social"] },
  { term: "bestie.", meaning: "close friend", tags: ["social"] },
  { term: "best friend", meaning: "close friend", tags: ["social"] },
  { term: "squad", meaning: "friend group", tags: ["friends"] },
  { term: "the boys", meaning: "friend group", tags: ["friends"] },
  { term: "the girls", meaning: "friend group", tags: ["friends"] },
  { term: "hang", meaning: "spend time together", tags: ["friends"] },
  { term: "kick it", meaning: "hang out", tags: ["friends"] },
  { term: "link up", meaning: "meet up", tags: ["friends"] },
  { term: "pull up", meaning: "come over or arrive", tags: ["friends"] },
  { term: "slide", meaning: "come through", tags: ["friends"] },
  { term: "function", meaning: "party", tags: ["friends"] },
  { term: "kickback", meaning: "casual hangout", tags: ["friends"] },
  { term: "kick back", meaning: "casual hangout", tags: ["friends"] },
  { term: "pregame", meaning: "gather before the main event", tags: ["friends"] },
  { term: "afters", meaning: "afterparty", tags: ["friends"] },
  { term: "sneaky link", meaning: "secret meetup", tags: ["dating"] },
  { term: "talking stage", meaning: "early undefined dating", tags: ["dating"] },
  { term: "hard launch", meaning: "publicly announcing a relationship", tags: ["dating"] },
  { term: "soft launch", meaning: "hinting at a relationship", tags: ["dating"] },
  { term: "ghost", meaning: "stop replying", tags: ["social"] },
  { term: "left on read", meaning: "message seen and ignored", tags: ["social"] },
  { term: "left on delivered", meaning: "message ignored", tags: ["social"] },
  { term: "dry", meaning: "giving little response", tags: ["social"] },
  { term: "breadcrumbing", meaning: "giving just enough attention to keep someone interested", tags: ["dating"] },
  { term: "love bomb", meaning: "overwhelm with affection", tags: ["dating"] },
  { term: "red flag", meaning: "warning sign", tags: ["dating"] },
  { term: "green flag", meaning: "good sign", tags: ["dating"] },
  { term: "beige flag", meaning: "odd but harmless trait", tags: ["dating"] },
  { term: "ick.", meaning: "turn-off", tags: ["dating"] },
  { term: "rizzless", meaning: "lacking charm", tags: ["dating"] },
  { term: "w rizz", meaning: "good charm", tags: ["dating"] },
  { term: "l rizz", meaning: "bad charm", tags: ["dating"] },
  { term: "unspoken rizz", meaning: "charm without talking much", tags: ["dating"] },
  { term: "aura points", meaning: "coolness score", tags: ["social"] },
  { term: "minus aura", meaning: "lost coolness", tags: ["social"] },
  { term: "plus aura", meaning: "gained coolness", tags: ["social"] },
  { term: "npc energy", meaning: "acting robotic", tags: ["social"] },
  { term: "side quest", meaning: "distracting detour", tags: ["everyday"] },
  { term: "lore", meaning: "backstory", tags: ["social"] },
  { term: "canon event", meaning: "inevitable life moment", tags: ["everyday"] },
  { term: "era", meaning: "current phase", tags: ["everyday"] },
  { term: "in my era", meaning: "in this phase of life", tags: ["everyday"] },
  { term: "girl dinner", meaning: "a random snack meal", tags: ["dinner"] },
  { term: "girl math", meaning: "playful justification of spending", tags: ["money"] },
  { term: "boy math", meaning: "playful justification of spending", tags: ["money"] },
  { term: "roman empire", meaning: "something someone thinks about constantly", tags: ["social"] },
  { term: "beige", meaning: "bland", tags: ["negative"] },
  { term: "beige.", meaning: "bland", tags: ["negative"] },
  { term: "pick-me", meaning: "seeking approval by putting others down", tags: ["social"] },
  { term: "stan", meaning: "enthusiastic fan", tags: ["social"] },
  { term: "stanning", meaning: "enthusiastically supporting", tags: ["social"] },
  { term: "ship", meaning: "want two people to be together", tags: ["dating"] },
  { term: "shipping", meaning: "wanting two people together", tags: ["dating"] },
  { term: "otp", meaning: "favorite couple", tags: ["dating"] },
  { term: "otp.", meaning: "favorite couple", tags: ["dating"] },
  { term: "otp energy", meaning: "couple energy", tags: ["dating"] },
  { term: "otp vibes", meaning: "couple vibes", tags: ["dating"] },
  { term: "otp.", meaning: "favorite pairing", tags: ["dating"] },
];

const STYLE_CONTEXT = [
  "drip",
  "fit",
  "kicks",
  "shoes",
  "jacket",
  "hoodie",
  "car",
  "whip",
  "song",
  "beat",
  "hair",
  "cut",
  "fade",
  "outfit",
  "jordans",
];
const MONEY_CONTEXT = ["money", "cash", "budget", "rent", "broke", "allowance", "bands", "bread"];
const TIME_CONTEXT = ["schedule", "time", "calendar", "deadline"];
const COMPLIMENT_WORDS = [
  "fire",
  "gas",
  "heat",
  "clean",
  "fresh",
  "sick",
  "dope",
  "lit",
  "goated",
  "bussin",
  "slaps",
  "valid",
  "ate",
  "slay",
  "slayed",
  "tough",
  "hard",
  "tight",
  "fly",
  "drippy",
];

export type ResolvedMeaning = {
  plain: string;
  topic: string;
  slangHits: string[];
  confident: boolean;
};

function normalizeLoose(input: string): string {
  return input
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9$\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function hasAny(text: string, words: string[]): boolean {
  return words.some((word) => new RegExp(`\\b${word}\\b`, "i").test(text));
}

function tightMeaning(text: string): string {
  if (hasAny(text, STYLE_CONTEXT) || hasAny(text, COMPLIMENT_WORDS.filter((word) => word !== "tight"))) {
    return "really cool, sharp, or impressive";
  }
  if (hasAny(text, MONEY_CONTEXT)) return "short on money";
  if (hasAny(text, TIME_CONTEXT)) return "short on time";
  if (/\b(i am|im|i'm|bro is|he is|she is|they are|they're)\s+tight\b/.test(text) || /\btight\b/.test(text)) {
    return "annoyed or mad";
  }
  return "awesome or sharp";
}

function cleanMeaning(text: string): string {
  if (hasAny(text, STYLE_CONTEXT) || /\b(fit|drip|kicks|whip|outfit)\b/.test(text)) {
    return "sharp or stylish";
  }
  if (/\b(room|dishes|kitchen|house|chore)\b/.test(text)) return "tidy";
  return "sharp or tidy, depending on context";
}

export function findSlangHits(input: string): SlangEntry[] {
  const text = ` ${normalizeLoose(input)} `;
  const hits: SlangEntry[] = [];
  const seen = new Set<string>();
  const sorted = [...SLANG_LEXICON].sort((a, b) => b.term.length - a.term.length);
  for (const entry of sorted) {
    const term = entry.term.trim().toLowerCase();
    if (!term || seen.has(term)) continue;
    const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const pattern = new RegExp(`(?:^|\\s)${escaped}(?=\\s|$)`);
    if (pattern.test(text.trim()) && !(term === "pick me" && /\bpick me up\b/.test(text))) {
      hits.push(entry);
      seen.add(term);
    }
  }
  return hits;
}

export function resolveMeaning(input: string, direction: Direction): ResolvedMeaning | null {
  const text = normalizeLoose(input);
  if (!text) return null;
  const hits = findSlangHits(input);
  const slangHits = hits.map((hit) => hit.term);
  const everyday = resolveEveryday(text, direction, slangHits);
  if (everyday) return everyday;

  if (direction === "teen-to-parent") {
    if (/\bdrip\b/.test(text) && /\btight\b/.test(text)) {
      return {
        plain: "That outfit looks really good and sharp.",
        topic: "style-compliment",
        slangHits,
        confident: true,
      };
    }
    if (/\bfit\b/.test(text) && /\bclean\b/.test(text)) {
      return {
        plain: "That outfit looks sharp.",
        topic: "style-compliment",
        slangHits,
        confident: true,
      };
    }
    if (/\bkicks\b/.test(text) && hasAny(text, COMPLIMENT_WORDS)) {
      return {
        plain: "Those shoes look really good.",
        topic: "style-compliment",
        slangHits,
        confident: true,
      };
    }
    if (/\btight\b/.test(text)) {
      const sense = tightMeaning(text);
      if (sense.startsWith("short on money")) {
        return { plain: "Money is short right now.", topic: "money", slangHits, confident: true };
      }
      if (sense.startsWith("short on time")) {
        return { plain: "Time is short right now.", topic: "time", slangHits, confident: true };
      }
      if (sense.startsWith("annoyed")) {
        return { plain: "They are annoyed or mad right now.", topic: "mood", slangHits, confident: true };
      }
      return {
        plain: "That looks really cool and sharp.",
        topic: "style-compliment",
        slangHits,
        confident: true,
      };
    }
    if (/\bfood\b/.test(text) && /\bbussin\b/.test(text)) {
      return { plain: "This food is really good.", topic: "food", slangHits, confident: true };
    }
    if (/\btweaking\b/.test(text)) {
      return {
        plain: "They are saying someone is overreacting or acting irrational.",
        topic: "reaction",
        slangHits,
        confident: true,
      };
    }
    if (/\bfumbled\b/.test(text)) {
      return {
        plain: "They messed up an opportunity.",
        topic: "mistake",
        slangHits,
        confident: true,
      };
    }
    if (/\byapping\b/.test(text) || /\byap\b/.test(text)) {
      return { plain: "Stop talking so much.", topic: "attitude", slangHits, confident: true };
    }
    if (/\bcooked\b/.test(text)) {
      return {
        plain: "They are in trouble or the situation is going badly.",
        topic: "trouble",
        slangHits,
        confident: true,
      };
    }
    if (/\bghosted\b/.test(text)) {
      return {
        plain: "Someone stopped replying and ignored them.",
        topic: "social",
        slangHits,
        confident: true,
      };
    }
    if (/\bmid\b/.test(text)) {
      return { plain: "That is mediocre.", topic: "judgment", slangHits, confident: true };
    }
    if (/\bno rizz\b/.test(text)) {
      return {
        plain: "They are saying someone has no charm.",
        topic: "dating",
        slangHits,
        confident: true,
      };
    }
    if (/^never mind$/.test(text)) {
      return { plain: "They are saying to drop it.", topic: "dismiss", slangHits, confident: true };
    }
    if (/\bdelulu\b/.test(text)) {
      return { plain: "They are saying that is delusional.", topic: "reaction", slangHits, confident: true };
    }
    if (/\bmid\b/.test(text)) {
      return { plain: "They are saying that is mediocre.", topic: "reaction", slangHits, confident: true };
    }
    if (/\bate\b/.test(text) && !/\b(food|lunch|dinner|breakfast)\b/.test(text)) {
      return { plain: "They are saying that was done extremely well.", topic: "praise", slangHits, confident: true };
    }
    if (/\bglazing\b/.test(text)) {
      return { plain: "They are saying someone is overpraising.", topic: "social", slangHits, confident: true };
    }
    if (/\bnpc\b/.test(text)) {
      return { plain: "They are saying someone is acting robotic.", topic: "social", slangHits, confident: true };
    }
    if (/\bcrashout\b/.test(text)) {
      const plain = /\b(don't|dont|do not|never)\b/.test(text)
        ? "They are asking you not to freak out."
        : "They are saying someone is about to freak out.";
      return { plain, topic: "reaction", slangHits, confident: true };
    }
    if (/\bick\b/.test(text)) {
      return { plain: "They are saying that was an instant turn-off.", topic: "dating", slangHits, confident: true };
    }
    if (/\bcooked\b/.test(text)) {
      return { plain: "They are saying the situation is going badly.", topic: "reaction", slangHits, confident: true };
    }
    if (/\brizz\b/.test(text)) {
      return {
        plain: "They are saying someone has a lot of charm.",
        topic: "dating",
        slangHits,
        confident: true,
      };
    }
    if (/\bon read\b/.test(text)) {
      return {
        plain: "They saw the message and did not reply.",
        topic: "social",
        slangHits,
        confident: true,
      };
    }
    if (/^bet( that)?$/.test(text)) {
      return { plain: "Deal. Sounds good.", topic: "agree", slangHits, confident: true };
    }
    if (/\bbet\b/.test(text) && /\bhome\b/.test(text)) {
      const time = input.match(/\b\d{1,2}(?::\d{2})?\s?(?:am|pm)?\b/i)?.[0];
      return {
        plain: time ? `Deal. They will be home at ${time}.` : "Deal. They will be home.",
        topic: "curfew",
        slangHits,
        confident: true,
      };
    }
    if (/\bcap\b/.test(text) && !/\bno cap\b/.test(text)) {
      return { plain: "They are saying that is a lie.", topic: "truth", slangHits, confident: true };
    }
    if (/\bgas\b/.test(text) && /\b(money|fuel|tank|car)\b/.test(text)) {
      return {
        plain: "They need money for gas.",
        topic: "money",
        slangHits,
        confident: true,
      };
    }
    if (/\bfit\b/.test(text) && /\bhard\b/.test(text)) {
      return {
        plain: "That outfit looks great.",
        topic: "style-compliment",
        slangHits,
        confident: true,
      };
    }
    if (/\bgiving\b/.test(text) && /\bmain character\b/.test(text)) {
      return {
        plain: "They're acting like the star of the show.",
        topic: "reaction",
        slangHits,
        confident: true,
      };
    }
    if (hits.length > 0 && text.split(" ").length <= 10) {
      const translated = translateTokens(text, "teen-to-parent");
      return {
        plain: translated,
        topic: "slang",
        slangHits,
        confident: false,
      };
    }
    return null;
  }

  if (/\b(like|love|liked|loves|great|good)\b/.test(text) && /\b(song|track|music|beat|album)\b/.test(text)) {
    return { plain: "I really like this song.", topic: "music-compliment", slangHits, confident: true };
  }
  if (/\b(movie|film|show)\b/.test(text) && /\b(good|great|amazing|liked|like|love)\b/.test(text)) {
    return { plain: "That movie was really good.", topic: "movie-compliment", slangHits, confident: true };
  }
  if (/\b(dinner|food|meal)\b/.test(text) && /\b(delicious|good|great|amazing|tasty)\b/.test(text)) {
    return { plain: "This food is delicious.", topic: "food-compliment", slangHits, confident: true };
  }
  if (/\bnice outfit\b/.test(text) || /\boutfit looks\b/.test(text) || /\byou look great\b/.test(text) || /\byou look good\b/.test(text)) {
    return {
      plain: "That outfit looks good.",
      topic: "style-compliment",
      slangHits,
      confident: true,
    };
  }
  if (/\bgood job\b/.test(text) || /\bproud of you\b/.test(text) || /\bi am proud\b/.test(text)) {
    return { plain: "Good job. I am proud of you.", topic: "pride", slangHits, confident: true };
  }
  if (/\bhilarious\b/.test(text) || /\byou are funny\b/.test(text) || /\byoure funny\b/.test(text) || /\bso funny\b/.test(text)) {
    return { plain: "That is hilarious.", topic: "humor", slangHits, confident: true };
  }
  if (/\btired\b/.test(text) || /\bsleepy\b/.test(text) || /\bexhausted\b/.test(text)) {
    return { plain: "I am so tired.", topic: "tired", slangHits, confident: true };
  }
  if (/\bdo not understand\b/.test(text) || /\bdont understand\b/.test(text) || /\bwhat you mean\b/.test(text) || /\bconfused\b/.test(text)) {
    return { plain: "I do not understand what you mean.", topic: "confused", slangHits, confident: true };
  }
  if (/\bexcited\b/.test(text)) {
    return { plain: "I am excited.", topic: "excited", slangHits, confident: true };
  }
  if (/\bannoyed\b/.test(text) || /\bmad\b/.test(text)) {
    return { plain: "I am annoyed.", topic: "annoyed", slangHits, confident: true };
  }
  if (/\bclean your room\b/.test(text) || /\bclean the room\b/.test(text)) {
    return { plain: "Clean your room.", topic: "chores", slangHits, confident: true };
  }
  if (/\byou are late\b/.test(text) || /\byoure late\b/.test(text) || /\byou're late\b/.test(input.toLowerCase())) {
    return { plain: "You are late.", topic: "late", slangHits, confident: true };
  }
  if (/\bwhere are you\b/.test(text)) {
    return { plain: "Where are you right now?", topic: "location", slangHits, confident: true };
  }
  return null;
}

function resolveEveryday(
  text: string,
  direction: Direction,
  slangHits: string[],
): ResolvedMeaning | null {
  const hit = (plain: string, topic: string): ResolvedMeaning => ({
    plain,
    topic,
    slangHits,
    confident: true,
  });

  if (/\bhappy birthday\b/.test(text)) return hit("Happy birthday.", "birthday");
  if (/\b(i love you|love you)\b/.test(text)) return hit("I love you.", "affection");
  if (/\b(i miss you|miss you)\b/.test(text)) return hit("I miss you.", "miss");
  if (/\b(thanks dad|thank you|thanks)\b/.test(text)) return hit("Thank you.", "thanks");
  if (/\bhow was school\b/.test(text)) return hit("How was school?", "school-checkin");
  if (/\bbudget\b/.test(text) && /\b(venmo|money|cash)\b/.test(text)) {
    return hit("No extra money. Make a budget first.", "budget");
  }
  if (/\bdishes\b/.test(text) && /\b(not|dont|do not|idc)\b/.test(text)) {
    return hit("They are not doing the dishes right now.", "chores");
  }
  if (/\byou did great\b/.test(text) || /\byou did good\b/.test(text)) {
    return hit("You did great.", "praise");
  }
  if (/\b(sorry i am late|sorry im late|sorry i'm late)\b/.test(text) || (/\bsorry\b/.test(text) && /\blate\b/.test(text))) {
    return hit("Sorry, I am late.", "apology-late");
  }
  if (/\bfailed\b/.test(text) && /\b(quiz|test|exam)\b/.test(text)) {
    return hit("I failed the quiz.", "failed-quiz");
  }
  if (/\b(i am bored|im bored|nothing to do)\b/.test(text)) {
    return hit("I am bored and have nothing to do.", "bored");
  }
  if (/\bok boomer\b/.test(text) || /\bokay boomer\b/.test(text)) {
    return hit("They are teasing you for sounding old-fashioned.", "tease");
  }
  if (direction === "teen-to-parent") {
    if (/\bkicks\b/.test(text) && /\b(fire|clean|fresh|tight|dope|sick)\b/.test(text)) {
      return hit("Those shoes look really good.", "style-compliment");
    }
    if (/^bet$/.test(text)) return hit("Deal. Sounds good.", "agree");
    if (/\bate that\b/.test(text) || /\bate\b/.test(text)) {
      return hit("They did that really well.", "praise");
    }
    if (/\bfire\b/.test(text)) return hit("That was really good.", "praise");
    if (/\bno cap\b/.test(text) && /\bcrazy\b/.test(text)) {
      return hit("That was wild.", "reaction");
    }
    if (/\bwhip\b/.test(text) && /\bclean\b/.test(text)) {
      return hit("Your car looks sharp.", "style-compliment");
    }
    if (/\bobsessed\b/.test(text) && /\b(song|track|music)\b/.test(text)) {
      return hit("They are really into this song.", "music-compliment");
    }
  }
  return null;
}

function translateTokens(text: string, direction: Direction): string {
  let next = ` ${text} `;
  if (/\btight\b/.test(text)) {
    next = next.replace(/\btight\b/g, tightMeaning(text));
  }
  if (/\bclean\b/.test(text)) {
    next = next.replace(/\bclean\b/g, cleanMeaning(text));
  }
  const sorted = [...SLANG_LEXICON].sort((a, b) => b.term.length - a.term.length);
  for (const entry of sorted) {
    if (entry.term === "tight" || entry.term === "clean") continue;
    const term = entry.term.trim().toLowerCase();
    if (!term) continue;
    next = next.replace(new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "g"), entry.meaning);
  }
  const plain = next.replace(/\s+/g, " ").trim();
  if (direction === "teen-to-parent") {
    return plain.charAt(0).toUpperCase() + plain.slice(1) + (plain.endsWith(".") ? "" : ".");
  }
  return plain;
}

function slangPlain(input: string, fallback: string): string {
  const text = input.toLowerCase();
  if (/\bdelulu\b/.test(text)) return "They think that idea is pure fantasy.";
  if (/\bmid\b/.test(text)) return "They think that was mediocre.";
  if (/\bate\b/.test(text) && !/\b(food|lunch|dinner|breakfast)\b/.test(text)) return "They think that was done extremely well.";
  if (/\bglazing\b/.test(text)) return "They think someone is overpraising.";
  if (/\bnpc\b/.test(text)) return "They think someone is acting robotic.";
  if (/\bcooked\b/.test(text)) return /\b(i'm|im|i am)\b/.test(text) ? "They are in trouble." : "They think the situation is going badly.";
  if (/\bcrashout\b/.test(text)) {
    if (/\b(don't|dont|do not|never)\b/.test(text)) return "They are asking you not to freak out.";
    return /\b(i'm|im|i am)\b/.test(text) ? "They are about to freak out." : "They think someone is about to freak out.";
  }
  if (/\bick\b/.test(text)) return "They got an instant turn-off.";
  if (/\bunspoken rizz\b/.test(text)) return "They mean charm without saying a word.";
  if (/\bno rizz\b/.test(text)) return "They think someone has no charm.";
  if (/\brizz\b/.test(text)) return "They think someone has charm.";
  return fallback;
}

function modeScore(mode: ModeId): { cringeScore: number; cringeVerdict: string } {
  if (mode === "landit") return { cringeScore: 14, cringeVerdict: "Unbothered dad aura" };
  if (mode === "lowkey") return { cringeScore: 22, cringeVerdict: "Dad side-eye" };
  if (mode === "broiler") return { cringeScore: 82, cringeVerdict: "Roast with receipts" };
  return { cringeScore: 48, cringeVerdict: "Lethal dad swagger" };
}

export function renderResolvedMeaning(
  meaning: ResolvedMeaning,
  mode: ModeId,
  direction: Direction,
  input = "",
): RewriteResult {
  const meter = modeScore(mode);
  let text = meaning.plain;

  if (direction === "teen-to-parent") {
    if (meaning.topic === "style-compliment") {
      if (mode === "landit") text = "That outfit is really sharp.";
      else if (mode === "lowkey") text = "Nice outfit.";
      else if (mode === "broiler") {
        text =
          "Translation: the outfit showed up dressed like it pays rent. The clothes look awesome, not like the budget is crying.";
      } else {
        text = "They're complimenting the outfit. That style looks really sharp.";
      }
      if (meaning.plain.toLowerCase().includes("shoe")) {
        if (mode === "landit") text = "Those shoes look really good.";
        else if (mode === "lowkey") text = "Nice shoes.";
        else if (mode === "broiler") {
          text = "The shoes look excellent. The sneakers understood the assignment.";
        } else text = "They're complimenting the shoes. Those shoes look really good.";
      }
      if (meaning.plain.toLowerCase().includes("car looks sharp")) {
        if (mode === "landit") text = "Your car looks sharp.";
        else if (mode === "lowkey") text = "Clean car.";
        else if (mode === "broiler") {
          text = "The car looks sharp. The ride showed up detailed and employed.";
        } else text = "They're saying the car looks sharp.";
      }
    if (meaning.plain.toLowerCase().includes("outfit looks sharp") && !meaning.plain.toLowerCase().includes("really good and sharp")) {
        if (mode === "landit") text = "That outfit looks sharp.";
        else if (mode === "lowkey") text = "Clean outfit.";
        else if (mode === "broiler") {
          text = "The outfit looks sharp. The clothes showed up pressed and employed.";
        } else text = "They're saying the outfit looks sharp.";
      }
    } else {
      text = teenVoice(slangPlain(input, meaning.plain), input || meaning.plain, mode);
    }
  } else if (meaning.topic === "music-compliment") {
    if (mode === "landit") text = "Okay, this song actually slaps.";
    else if (mode === "lowkey") text = "Lowkey this track hits.";
    else if (mode === "broiler") {
      text = "Yo, this track is straight fire — throw it on aux before I start throwing up signs in the driveway.";
    } else text = "This track is straight fire, no cap.";
  } else if (meaning.topic === "birthday") {
    if (mode === "landit") text = "Happy birthday to you.";
    else if (mode === "lowkey") text = "birthday. cake later.";
    else if (mode === "broiler") text = "another year unlocked and the cake is not optional. enjoy the day.";
    else text = "birthday W. enjoy the day.";
  } else if (meaning.topic === "affection") {
    if (mode === "landit") text = "Love you, always.";
    else if (mode === "lowkey") text = "love you.";
    else if (mode === "broiler") text = "Love you. that is the whole message, no side quest.";
    else text = "love you. that is the whole message.";
  } else if (meaning.topic === "miss") {
    if (mode === "landit") text = "Miss you a lot.";
    else if (mode === "lowkey") text = "miss you.";
    else if (mode === "broiler") text = "Miss you. the house is too quiet and that is not a metaphor.";
    else text = "miss you. come say hi.";
  } else if (meaning.topic === "thanks") {
    if (mode === "landit") text = "Thank you.";
    else if (mode === "lowkey") text = "thanks.";
    else if (mode === "broiler") text = "thank you. manners still slap.";
    else text = "thanks, no cap.";
  } else if (meaning.topic === "budget") {
    if (mode === "landit") text = "Make a budget before asking for more money.";
    else if (mode === "lowkey") text = "budget first.";
    else if (mode === "broiler") text = "Venmo is not a personality. make a budget before the next ask.";
    else text = "no Venmo. make a budget first.";
  } else if (meaning.topic === "school-checkin") {
    if (mode === "landit") text = "How did school go?";
    else if (mode === "lowkey") text = "school okay?";
    else if (mode === "broiler") text = "how did school go? I want the real recap, not the one-word trailer.";
    else text = "how did school go? give me the real version.";
  } else if (meaning.topic === "praise") {
    if (mode === "landit") text = "That was a big W.";
    else if (mode === "lowkey") text = "you did good.";
    else if (mode === "broiler") text = "that was a big W. the scoreboard and I both noticed.";
    else text = "big W today.";
  } else if (meaning.topic === "apology-late") {
    if (mode === "landit") text = "My bad, I showed up late.";
    else if (mode === "lowkey") text = "my bad, late.";
    else if (mode === "broiler") text = "my bad. the clock won this round and I showed up late.";
    else text = "my bad, I showed up late.";
  } else if (meaning.topic === "failed-quiz") {
    if (mode === "landit") text = "They failed that quiz.";
    else if (mode === "lowkey") text = "quiz fail. noted.";
    else if (mode === "broiler") text = "they failed that quiz. the retake is the sequel.";
    else text = "they failed that quiz. we fix the next one.";
  } else if (meaning.topic === "bored") {
    if (mode === "landit") text = "You're bored.";
    else if (mode === "lowkey") text = "bored. got it.";
    else if (mode === "broiler") text = "you're bored. the couch is not a personality.";
    else text = "you're bored. find a side quest that isn't scrolling.";
  } else if (meaning.topic === "tease") {
    if (mode === "landit") text = "They are teasing you for sounding old-fashioned.";
    else if (mode === "lowkey") text = "they're teasing you.";
    else if (mode === "broiler") text = "Ok boomer means they think you sound old-fashioned. Take the L with dignity.";
    else text = "They're teasing you for sounding like a boomer.";
  } else if (meaning.topic === "agree") {
    if (mode === "landit") text = "Deal. Sounds good.";
    else if (mode === "lowkey") text = "deal.";
    else if (mode === "broiler") text = "Bet means deal. They agreed. No extra minutes requested.";
    else text = "They're saying deal, sounds good.";
  } else if (meaning.topic === "movie-compliment") {
    if (mode === "landit") text = "That movie was actually good.";
    else if (mode === "lowkey") text = "movie slapped.";
    else if (mode === "broiler") text = "that movie was so good I forgot to complain about the runtime. elite cinema, no notes.";
    else text = "that movie was straight fire, no cap.";
  } else if (meaning.topic === "food-compliment") {
    if (mode === "landit") text = "This dinner is really good.";
    else if (mode === "lowkey") text = "food hits.";
    else if (mode === "broiler") text = "this dinner is bussin. I would fight a raccoon for the last bite and I am not joking.";
    else text = "this food is bussin, no cap.";
  } else if (meaning.topic === "style-compliment") {
    if (mode === "landit") text = "That fit is clean.";
    else if (mode === "lowkey") text = "fit looks good.";
    else if (mode === "broiler") text = "the outfit showed up and understood the assignment.";
    else text = "that fit is clean, no cap.";
  } else if (meaning.topic === "pride") {
    if (mode === "landit") text = "Proud of that. Solid work.";
    else if (mode === "lowkey") text = "W today.";
    else if (mode === "broiler") text = "that was solid work. you stood on business and the scoreboard noticed. proud, no cap.";
    else text = "that was solid work. you locked in and got the W.";
  } else if (meaning.topic === "humor") {
    if (mode === "landit") text = "That was actually funny.";
    else if (mode === "lowkey") text = "okay that was funny.";
    else if (mode === "broiler") text = "you're funny. I laughed so hard the group chat filed a noise complaint.";
    else text = "that's hilarious. elite humor, no cap.";
  } else if (meaning.topic === "tired") {
    if (mode === "landit") text = "I'm really tired.";
    else if (mode === "lowkey") text = "low battery.";
    else if (mode === "broiler") text = "I'm so tired my soul hit 1 percent and started looking for a charger.";
    else text = "I'm cooked. zero energy, need sleep.";
  } else if (meaning.topic === "confused") {
    if (mode === "landit") text = "I'm confused. Say that again.";
    else if (mode === "lowkey") text = "wait, what?";
    else if (mode === "broiler") text = "I'm confused. speak English, the slang just did a backflip and left.";
    else text = "I'm confused. say it straight.";
  } else if (meaning.topic === "excited") {
    if (mode === "landit") text = "I'm excited.";
    else if (mode === "lowkey") text = "lowkey hyped.";
    else if (mode === "broiler") text = "I'm so excited I might start a parade in the kitchen.";
    else text = "I'm hyped, no cap.";
  } else if (meaning.topic === "annoyed") {
    if (mode === "landit") text = "I'm annoyed.";
    else if (mode === "lowkey") text = "kinda pressed.";
    else if (mode === "broiler") text = "I'm annoyed. the patience meter just left the chat.";
    else text = "I'm tight. not the fun kind.";
  } else if (meaning.topic === "chores") {
    if (mode === "landit") text = "That room needs cleaning.";
    else if (mode === "lowkey") text = "room. clean it.";
    else if (mode === "broiler") text = "that room is a disaster. the floor filed a missing persons report and I am not paying it rent.";
    else text = "that mess already had its turn. clean the room.";
  } else if (meaning.topic === "late") {
    if (mode === "landit") text = "You're late.";
    else if (mode === "lowkey") text = "late. clock still works.";
    else if (mode === "broiler") text = "you're late. the clock is not delulu and neither am I.";
    else text = "you're late. lock in and move.";
  } else if (meaning.topic === "location") {
    if (mode === "landit") text = "Where are you?";
    else if (mode === "lowkey") text = "where you at?";
    else if (mode === "broiler") text = "where you at? I need a real pin, not a mysterious side quest.";
    else text = "where you at rn? text me the real answer.";
  } else if (mode === "landit") {
    text = meaning.plain.endsWith(".") || meaning.plain.endsWith("?") ? meaning.plain : `${meaning.plain}.`;
  } else if (mode === "lowkey") {
    text = meaning.plain.replace(/[.!?]+$/, "");
  } else if (mode === "broiler") {
    text = `${meaning.plain.replace(/[.!?]+$/, "")}. Say it plain and mean it.`;
  } else {
    text = `${meaning.plain.replace(/[.!?]+$/, "")}. No extra speech.`;
  }

  return {
    text,
    cringeScore: meter.cringeScore,
    cringeVerdict: meter.cringeVerdict,
  };
}

export function slangLexiconSize(): number {
  return new Set(SLANG_LEXICON.map((entry) => entry.term.trim().toLowerCase()).filter(Boolean)).size;
}
