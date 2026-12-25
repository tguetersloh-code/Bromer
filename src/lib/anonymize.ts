const KNOWN_NAMES = new Set(
  [
    "chloe",
    "jake",
    "maya",
    "liam",
    "emma",
    "tyler",
    "sarah",
    "olivia",
    "noah",
    "ava",
    "sophia",
    "jackson",
    "lucas",
    "mia",
    "amelia",
    "harper",
    "ethan",
    "aiden",
    "ella",
    "scarlett",
    "grace",
    "zoe",
    "leo",
    "nora",
    "jack",
    "lucy",
    "henry",
    "mason",
    "logan",
    "layla",
    "riley",
    "jayden",
    "natalie",
    "dylan",
    "hannah",
    "caleb",
    "madison",
    "owen",
    "avery",
    "sofia",
    "isaiah",
    "claire",
    "nathan",
    "brooklyn",
    "hunter",
    "savannah",
    "christian",
    "audrey",
    "aaron",
    "bella",
    "eli",
    "anna",
    "jordan",
    "alex",
    "sam",
    "chris",
    "taylor",
    "morgan",
    "jamie",
    "casey",
    "davis",
    "chen",
    "patel",
    "miller",
    "lee",
  ].map((name) => name.toLowerCase()),
);

const PROTECTED_WORDS = new Set(
  [
    "i",
    "i'm",
    "i'll",
    "i've",
    "i'd",
    "bro",
    "mom",
    "dad",
    "mama",
    "papa",
    "instagram",
    "tiktok",
    "bromer",
    "english",
    "monday",
    "tuesday",
    "wednesday",
    "thursday",
    "friday",
    "saturday",
    "sunday",
    "january",
    "february",
    "march",
    "april",
    "may",
    "june",
    "july",
    "august",
    "september",
    "october",
    "november",
    "december",
    "full",
    "send",
    "landit",
    "lowkey",
    "broiler",
    "ok",
    "okay",
    "tv",
    "usa",
    "uk",
  ].map((word) => word.toLowerCase()),
);

const EMAIL_RE = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;
const PHONE_RE =
  /(?:\+?1[-.\s]?)?(?:\(?\d{3}\)?[-.\s]?)\d{3}[-.\s]?\d{4}\b/g;
const HANDLE_RE = /@[A-Za-z0-9._]{2,30}/g;
const TITLE_RE =
  /\b(?:[Mm]r|[Mm]rs|[Mm]s|[Mm]iss|[Dd]r|[Pp]rof(?:essor)?|[Cc]oach)\.?\s+[A-Za-z][A-Za-z'-]+(?:\s+[A-Z][a-z'-]+)?/g;
const SCHOOL_RE =
  /\b[A-Z][A-Za-z'-]*(?:\s+[A-Z][A-Za-z'-]*)?\s+(?:High|Middle(?:\s+School)?|Elementary|Academy|Prep|School)\b/g;
const SCHOOL_RE_LOOSE =
  /\b[A-Za-z][A-Za-z'-]+\s+(?:high|middle school|elementary|academy)\b/gi;

function replaceKnownName(word: string): string | null {
  const possessive = /'s$/i.test(word);
  const bare = word.replace(/'s$/i, "");
  if (!KNOWN_NAMES.has(bare.toLowerCase())) return null;
  return possessive ? "[name]'s" : "[name]";
}

function scrubNames(text: string): string {
  let sentenceStart = true;
  return text.replace(/[A-Za-z][A-Za-z'-]*|[^A-Za-z]+/g, (token) => {
    if (!/^[A-Za-z]/.test(token)) {
      if (/[.!?\n]/.test(token)) sentenceStart = true;
      return token;
    }

    const known = replaceKnownName(token);
    if (known) {
      sentenceStart = false;
      return known;
    }

    const lower = token.toLowerCase();
    const looksLikeName = /^[A-Z][a-z]{1,20}$/.test(token);
    if (
      !sentenceStart &&
      looksLikeName &&
      !PROTECTED_WORDS.has(lower) &&
      !PROTECTED_WORDS.has(token)
    ) {
      sentenceStart = false;
      return "[name]";
    }

    sentenceStart = false;
    return token;
  });
}

export function anonymizeText(input: string): string {
  if (!input) return "";

  let text = input;
  text = text.replace(EMAIL_RE, "[email]");
  text = text.replace(PHONE_RE, "[number]");
  text = text.replace(HANDLE_RE, "@[handle]");
  text = text.replace(TITLE_RE, (match) =>
    /^coach\b/i.test(match.trim()) ? "[coach]" : "[teacher]",
  );
  text = text.replace(SCHOOL_RE, "[school]");
  text = text.replace(SCHOOL_RE_LOOSE, "[school]");
  text = scrubNames(text);
  return text.replace(/[ \t]{2,}/g, " ").trim();
}

export function anonymizePair(original: string, rewrite: string): {
  anonymizedOriginal: string;
  anonymizedRewrite: string;
} {
  return {
    anonymizedOriginal: anonymizeText(original),
    anonymizedRewrite: anonymizeText(rewrite),
  };
}
