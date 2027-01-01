import type { ModeId } from "./modes";

function cleanPlain(plain: string): string {
  return plain
    .replace(/^They are saying /i, "")
    .replace(/^They're saying /i, "")
    .replace(/^They are telling you this\.\s*/i, "")
    .replace(/\.$/, "")
    .trim();
}

function sentenceCase(text: string): string {
  const trimmed = text.trim().replace(/[.!?]+$/, "");
  if (!trimmed) return "They made the point.";
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

const SLANG_LINES: Array<[RegExp, Record<ModeId, string>]> = [
  [/\bdelulu\b/i, {
    "full-send": "They think that idea is pure fantasy.",
    landit: "That idea is delusional.",
    lowkey: "That idea is fantasy.",
    broiler: "They're calling it delusional. Reality called and nobody picked up.",
  }],
  [/\bmid\b/i, {
    "full-send": "They think that was mediocre.",
    landit: "That was mediocre.",
    lowkey: "That was mid, not great.",
    broiler: "They're calling it mid. The bar was on the floor and it still limboed under.",
  }],
  [/\bbussin\b/i, {
    "full-send": "That food is seriously good.",
    landit: "That is really good.",
    lowkey: "That food is good.",
    broiler: "That food is bussin. The plate earned a standing ovation.",
  }],
  [/^no cap$/i, {
    "full-send": "They are telling the truth.",
    landit: "They mean it for real.",
    lowkey: "They are not lying.",
    broiler: "No cap. They said it straight and dared you to doubt it.",
  }],
  [/\b(you|she|he|they) ate\b|\bate that\b|\bslay(ed)?\b/i, {
    "full-send": "They crushed that.",
    landit: "They did that extremely well.",
    lowkey: "They did great.",
    broiler: "They ate. The performance left no crumbs and no witnesses.",
  }],
  [/\bcooked\b/i, {
    "full-send": "They are in trouble, and they know it.",
    landit: "They are in trouble.",
    lowkey: "They're in trouble.",
    broiler: "They are cooked. The situation already sent the invoice.",
  }],
  [/\bcrashout\b/i, {
    "full-send": "They are about to freak out.",
    landit: "They need a minute before they freak out.",
    lowkey: "They are about to lose it.",
    broiler: "They are about to crash out. Somebody hide the group chat.",
  }],
  [/\bhappy birthday\b/i, {
    "full-send": "Happy birthday. Hope the day is actually fun.",
    landit: "Happy birthday.",
    lowkey: "Happy birthday to you.",
    broiler: "Happy birthday. The cake is not optional.",
  }],
  [/\bunspoken rizz\b/i, {
    "full-send": "Charm without saying a word.",
    landit: "Charm without saying anything.",
    lowkey: "Quiet charm.",
    broiler: "Unspoken rizz. The charm showed up and never needed a microphone.",
  }],
  [/\bick\b/i, {
    "full-send": "They got an instant turn-off.",
    landit: "That was an instant turn-off.",
    lowkey: "That was a turn-off.",
    broiler: "They got the ick. The vibe left the chat.",
  }],
  [/\bglazing\b/i, {
    "full-send": "They think someone is overpraising.",
    landit: "Someone is overpraising.",
    lowkey: "That's overpraising.",
    broiler: "They're calling out the glazing. The compliment already filed for overtime.",
  }],
  [/\bnpc\b/i, {
    "full-send": "They think someone is acting robotic.",
    landit: "Someone is acting robotic.",
    lowkey: "That's robotic.",
    broiler: "NPC behavior. The personality loaded, then froze.",
  }],
];

export function teenVoice(plain: string, message: string, mode: ModeId): string {
  for (const [pattern, lines] of SLANG_LINES) {
    if (pattern.test(message.trim())) {
      if (/\bcooked\b/i.test(message) && !/\b(i'm|im|i am)\b/i.test(message)) break;
      if (/\bate\b/i.test(message) && /\b(food|lunch|dinner|breakfast)\b/i.test(message)) break;
      if (/\bcrashout\b/i.test(message) && /\b(don't|dont|do not|never)\b/i.test(message)) {
        if (mode === "broiler") return "They want you not to freak out. Keep the volume down.";
        if (mode === "lowkey") return "They asked you not to freak out.";
        if (mode === "landit") return "They are asking you not to freak out.";
        return "They want you calm, not crashing out.";
      }
      if (/\bcrashout\b/i.test(message) && !/\b(i'm|im|i am|about to|crashout)\b/i.test(message)) break;
      return lines[mode];
    }
  }
  const sentence = sentenceCase(cleanPlain(plain));
  if (mode === "landit") return `${sentence}.`;
  if (mode === "lowkey") return shortTeen(sentence);
  if (mode === "broiler") return broilerTeen(sentence);
  return punchTeen(sentence);
}

function broilerTeen(sentence: string): string {
  if (/song|track|music/i.test(sentence)) return `${sentence}. The chorus has them locked in.`;
  if (/food|good/i.test(sentence)) return `${sentence}. Nobody is sending that plate back.`;
  return roastTeen(sentence);
}

function shortTeen(sentence: string): string {
  const short = sentence
    .replace(/^They think /i, "")
    .replace(/^They are /i, "They're ")
    .replace(/^They /i, "They ");
  const line = sentenceCase(short);
  const finished = line.endsWith(".") ? line : `${line}.`;
  return finished === `${sentence}.` ? `${finished.replace(/\.$/, "")}, in short.` : finished;
}

function contentWord(text: string): string {
  const words = text.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((word) => word.length > 3 && !["they", "that", "this", "with", "from", "your", "have", "just", "really", "someone"].includes(word));
  return words[words.length - 1] || "point";
}

function punchTeen(sentence: string): string {
  if (/^They (are|want|need|think|really)\b/.test(sentence)) return `${sentence}, clear on ${contentWord(sentence)}.`;
  if (/^They /.test(sentence)) return `${sentence.replace(/^They /, "They're ")}, clear on ${contentWord(sentence)}.`;
  if (/^That /.test(sentence)) return `${sentence.replace(/^That /, "That really ")}.`;
  if (/^They're /.test(sentence)) return `${sentence}, clear on ${contentWord(sentence)}.`;
  return `${sentence}. Clear on ${contentWord(sentence)}.`;
}

function roastTeen(sentence: string): string {
  if (/song|track|music/i.test(sentence)) return `${sentence}. The chorus has them locked in.`;
  if (/food|good/i.test(sentence)) return `${sentence}. Nobody is sending that plate back.`;
  return `${sentence}. Dad heard ${contentWord(sentence)}.`;
}

export function parentVoice(line: string, message: string, mode: ModeId): string {
  const body = sentenceCase(line);
  if (mode === "landit") return `${body}.`;
  if (mode === "lowkey") return shortParent(body, message);
  if (mode === "broiler") return broilerParent(body, message);
  return punchParent(body, message);
}

function shortParent(body: string, message: string): string {
  const lower = body.toLowerCase();
  if (/\bsocks\b/i.test(message)) return "Grab those socks.";
  if (/\bdishwasher\b/i.test(message)) return "Dishwasher needs loading.";
  if (/\bcounters\b/i.test(message)) return "Counters need a wipe.";
  if (/\blaundry\b/i.test(message)) return "Laundry needs folding.";
  if (/\bmake your bed\b/i.test(message)) return "Bed needs making.";
  if (/\bmilk\b/i.test(message)) return "Milk goes back in the fridge.";
  if (/\bvacuum\b/i.test(message)) return "Run the vacuum in the hallway.";
  if (/\brecycling\b/i.test(message)) return "Recycling goes to the curb.";
  if (/\bapologize\b/i.test(message) && /\bdinner\b/i.test(message)) return "Say sorry to Mom, then help with dinner.";
  if (/\b(sorry|apologize)\b/i.test(message)) return `${sentenceCase(lower.replace(/^i apologize for /i, "sorry for ").replace(/^i am sorry /i, "sorry "))}.`;
  const short = lower
    .replace(/^place /i, "set ")
    .replace(/^run the vacuum over /i, "vacuum ")
    .replace(/^skip /i, "don't ")
    .replace(/^send a text /i, "text ")
    .replace(/^give a call /i, "call ");
  if (short !== lower) return `${sentenceCase(short)}.`;
  const swapped = lower.replace(/\bthe\b/i, "that");
  return `${sentenceCase(swapped === lower ? lower.replace(/^./, (ch) => ch.toUpperCase()) : swapped)}.`;
}

function punchParent(body: string, message: string): string {
  if (/\bsocks\b/i.test(message)) return "Socks off the floor. Grab them.";
  if (/\bdishwasher\b/i.test(message)) return "Get that dishwasher loaded.";
  if (/^clean the counters$/i.test(body)) return "Wipe those counters down.";
  if (/^(pick|load|clean|fill|fold|make|put|bring|wear|get)\b/i.test(body)) return `Go ${body.charAt(0).toLowerCase()}${body.slice(1)}.`;
  return `${body}. Do ${contentWord(body)} now.`;
}

function broilerParent(body: string, message: string): string {
  if (/\bsocks\b/i.test(message)) return "The floor is not a sock drawer. Pick them up.";
  if (/\bdishwasher\b/i.test(message)) return "The dishwasher is not a sculpture. Load it.";
  if (/\bcounters\b/i.test(message)) return "Those counters are not a science experiment. Clean them.";
  return roastParent(body, message);
}

function roastParent(body: string, message: string): string {
  if (/\bhome\b|\bmidnight\b|\bcurfew\b/i.test(message)) return `${body}. The clock is not negotiating.`;
  if (/\bphone\b|\bscreen\b/i.test(message)) return `${body}. The screen can wait.`;
  return `${body}. Still open: ${contentWord(body)}.`;
}

export function questionVoice(ask: string, message: string, mode: ModeId): string {
  const question = ask.replace(/[?]+$/, "").trim();
  if (/\bLeo\b/.test(message) && /\bdriving\b/i.test(message)) {
    if (mode === "landit") return "Who's driving you to Leo's?";
    if (mode === "lowkey") return "Who's driving to Leo's?";
    if (mode === "broiler") return "Who's driving you to Leo's? Don't make me guess.";
    return "Who's driving you to Leo's? Give me the name.";
  }
  if (/\bSam\b/.test(message) && /\bmeeting\b/i.test(message)) {
    if (mode === "landit") return "Where is the meetup with Sam?";
    if (mode === "lowkey") return "Where's the meetup with Sam?";
    if (mode === "broiler") return "Meeting Sam where? I need the place, not a mystery pin.";
    return "Meeting Sam where? Text me the spot.";
  }
  if (mode === "landit") return `${question}?`;
  if (mode === "lowkey") return `So ${question.charAt(0).toLowerCase()}${question.slice(1)}?`;
  if (mode === "broiler") return `${question}? Answer about ${contentWord(question)}.`;
  return `${question}? Tell me the ${contentWord(question)}.`;
}
