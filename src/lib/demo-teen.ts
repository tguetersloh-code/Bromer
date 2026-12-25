import type { ModeId, SpiceLevel } from "./modes";

type TeenIntent =
  | "ghosting"
  | "cooked-grade"
  | "going-out"
  | "dishes"
  | "pickup"
  | "generic";

type ModeLines = Record<ModeId, string[]>;

const LINES: Record<Exclude<TeenIntent, "generic">, ModeLines> = {
  ghosting: {
    "full-send": [
      "A friend is quietly ignoring your teen and acting like a different person with a new group. Your teen is hurt, left out, and openly spiraling about it.",
      "Your teen thinks a friend is ghosting them and getting close with a new crowd. They're taking it personally and feeling pretty wrecked.",
    ],
    landit: [
      "Your teen feels ignored by a friend who is spending time with a new group. They're upset. This is hurt, not an emergency.",
      "A friendship feels colder, and your teen is taking it hard. They want to be understood, not talked out of the feeling.",
    ],
    lowkey: [
      "A friend seems distant and is hanging with new people. Your teen is sad about it and could use a little reassurance.",
      "Your teen feels left out by a friend. They're having a rough moment and would probably like a calm check-in.",
    ],
    broiler: [
      "Translation: a friend is acting like your teen does not exist, the new group is the shiny thing, and your teen is spiraling. They're hurt. They want backup, not a lecture.",
      "The friend went brand-new with a new crew, your teen noticed, and now the feelings are doing parkour. This is rejection sting, not a five-alarm crisis.",
    ],
  },
  "cooked-grade": {
    "full-send": [
      "Mr. Davis marked the grade down, and your teen thinks it was unfair. They're frustrated and want you to hear that, not immediately take the teacher's side.",
      "Your teen is mad about a grade from Mr. Davis. In their words, the teacher wrecked it for no reason, and they're genuinely annoyed.",
    ],
    landit: [
      "Your teen is upset about a grade from Mr. Davis and believes the mark was unfair. They're frustrated and want to be heard.",
      "A grade from Mr. Davis landed badly. Your teen thinks it was undeserved and is irritated, not necessarily in trouble.",
    ],
    lowkey: [
      "Your teen is bummed about a grade from Mr. Davis and feels it was unfair. A little sympathy will go further than a lecture right now.",
      "Mr. Davis's grade did not go the way your teen hoped. They're annoyed and want you on their side for a minute.",
    ],
    broiler: [
      "Mr. Davis dropped the grade and your teen has entered the \"this is a scam\" era. They're mad, they think it was unfair, and they want you on their side before anyone says \"did you study?\"",
      "Translation: the grade got cooked, your teen is heated, and the official teen position is that Mr. Davis did them dirty. Hear them out before the homework speech.",
    ],
  },
  "going-out": {
    "full-send": [
      "Your teen wants to go to Maya's tonight because everyone is going. They're pitching it as a casual hangout, not a party, and they really do not want to miss it.",
      "This is a FOMO ask: friends will be at Maya's, your teen wants in, and they're trying to keep it sounding low-key.",
    ],
    landit: [
      "Your teen is asking to go to Maya's tonight because friends will be there. They're saying it is a hangout, not a party.",
      "The request is simple: go to Maya's with the group. Your teen wants a yes and is trying to lower the stakes.",
    ],
    lowkey: [
      "Your teen wants to go to Maya's tonight because friends will be there. They're saying it is a casual hangout, not a party.",
      "Friends are gathering at Maya's, and your teen hopes they can go too. It sounds like a regular hang, from their side.",
    ],
    broiler: [
      "Everyone is going to Maya's, your teen cannot stand being the one left on read by real life, and \"it's not even a party\" is doing a lot of work. They want permission.",
      "Translation: FOMO is driving, Maya's is the venue, and your teen is pre-arguing the party question. They want to go.",
    ],
  },
  dishes: {
    "full-send": [
      "Your teen is saying they do not care and they are not doing the dishes right now. It's a blunt no, not a mystery.",
      "The dishes request just got declined. Your teen is digging in and does not want to do them at the moment.",
    ],
    landit: [
      "Your teen is refusing the dishes for now. They're being blunt, and the chore is still sitting there.",
      "This is a no on dishes right now. Your teen is not confused about the ask. They're pushing back.",
    ],
    lowkey: [
      "Your teen does not want to do the dishes right now. They're being short about it, and a calm reset may work better than a fight.",
      "Dishes are a no at the moment. Your teen is brushing it off, not asking for a big conversation.",
    ],
    broiler: [
      "Translation: the dishes lost, your teen has left the chat, and \"idc\" is the whole legal defense. The sink is still undefeated.",
      "Your teen is not doing the dishes right now, and they would like that on the record. The sponge remains unemployed.",
    ],
  },
  pickup: {
    "full-send": [
      "Your teen wants to know what you're doing later and is asking you to pick them up. This is a ride request with a casual opener.",
      "They're checking your plans, then asking for a pickup. Practical ask, teen packaging.",
    ],
    landit: [
      "Your teen is asking what you're doing later and whether you can pick them up.",
      "This is a ride request. Your teen wants to know if you can come get them.",
    ],
    lowkey: [
      "Your teen is checking in and hoping you can pick them up later. Pretty straightforward.",
      "They want a ride later, and they're asking in the most casual way possible.",
    ],
    broiler: [
      "\"Wyd later\" is not small talk. It is the trailer. The movie is: can you come get me.",
      "Your teen opened with vibes and closed with logistics. They need a pickup.",
    ],
  },
};

const GENERIC: ModeLines = {
  "full-send": [
    "Plain English: {gloss} Your teen is saying this with feeling, and the slang is just the packaging.",
    "Here's the vivid version: {gloss} That's the actual meaning under the teen phrasing.",
  ],
  landit: [
    "What they mean: {gloss} Take it at face value unless something else is going on.",
    "Grounded read: {gloss} No need to panic over the slang.",
  ],
  lowkey: [
    "Soft translation: {gloss} They're reaching out in teen shorthand.",
    "Light read: {gloss} A calm reply will land better than a deep dive.",
  ],
  broiler: [
    "Blunt translation: {gloss} The slang is loud. The meaning is not that mysterious.",
    "Parent reality: {gloss} Read the drama, then deal with the actual ask.",
  ],
};

const SLANG: Array<[RegExp, string]> = [
  [/\bngl\b/gi, "not gonna lie"],
  [/\bfr\b/gi, "for real"],
  [/\bts\b/gi, "this"],
  [/\bpmo\b/gi, "is really annoying me"],
  [/\blowkey\b/gi, "kind of"],
  [/\bhighkey\b/gi, "really"],
  [/\bcooked\b/gi, "wrecked"],
  [/\bcrashing out\b/gi, "spiraling"],
  [/\bacting brand new\b/gi, "acting like a different person"],
  [/\bbrand new\b/gi, "like a different person"],
  [/\bbruh\b/gi, "seriously"],
  [/\bidc\b/gi, "I don't care"],
  [/\bwyd\b/gi, "what are you doing"],
  [/\bimo\b/gi, "in my opinion"],
  [/\bno cap\b/gi, "seriously"],
  [/\bmid\b/gi, "mediocre"],
];

function detectTeenIntent(message: string): TeenIntent {
  const text = message.toLowerCase();
  if (/ghost|brand new|crashing out|new group/.test(text)) return "ghosting";
  if (/davis|cooked my grade|grade/.test(text)) return "cooked-grade";
  if (/maya|everyone is going|not even a party|can i go/.test(text)) return "going-out";
  if (/dish/.test(text)) return "dishes";
  if (/pick me up|pickup|ride|wyd later/.test(text)) return "pickup";
  return "generic";
}

function glossTeen(message: string): string {
  let text = message.trim().replace(/\s+/g, " ");
  for (const [pattern, replacement] of SLANG) {
    text = text.replace(pattern, replacement);
  }
  if (!/[.!?]$/.test(text)) text = `${text}.`;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)] as T;
}

function applyTeenSpice(text: string, spice: SpiceLevel): string {
  if (spice === "mild") {
    return text.replace(/\s+/g, " ").trim();
  }
  if (spice === "extra") {
    return `${text} That's the whole plot.`;
  }
  return text;
}

export function demoTeenToParent(
  message: string,
  mode: ModeId,
  spice: SpiceLevel,
): string {
  const intent = detectTeenIntent(message);
  const pool = intent === "generic" ? GENERIC[mode] : LINES[intent][mode];
  const raw = pick(pool).replaceAll("{gloss}", glossTeen(message));
  return applyTeenSpice(raw, spice);
}
