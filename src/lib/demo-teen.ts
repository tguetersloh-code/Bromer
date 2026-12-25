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
      "Straight version: a friend is icing your teen out and acting brand new with a new group. Your teen is hurt and spiraling. That's the whole text.",
      "No fog: your teen thinks a friend ghosted them and jumped to a new crowd. They're taking it personally and they're wrecked.",
    ],
    landit: [
      "A friend is pulling away and hanging with a new group. Your teen is upset. Hurt, not an emergency.",
      "The friendship feels colder. Your teen is taking it hard. They want to be heard, not talked out of it.",
    ],
    lowkey: [
      "Friend went quiet and found a new group. Your teen noticed, and they are not taking it well.",
      "Your teen feels left out. The text is loud because the feeling is.",
    ],
    broiler: [
      "Your teen just filed a friendship missing-persons report. The friend went brand new with a new crew, and your teen is crashing out in surround sound. They're hurt. They want backup, not a TED talk.",
      "Translation: the friend hit the eject button, the new group got the invite, and your teen is live-reacting the betrayal like it's a season finale. Hurt, not a five-alarm fire.",
    ],
  },
  "cooked-grade": {
    "full-send": [
      "Mr. Davis marked the grade down. Your teen thinks it was unfair, they're mad, and they want you to hear that before anyone asks if they studied.",
      "Your teen is heated about a grade from Mr. Davis. Their official position: the teacher wrecked it for no reason.",
    ],
    landit: [
      "Your teen is mad about a grade from Mr. Davis and thinks it was unfair. They want to be heard.",
      "A grade from Mr. Davis landed badly. Your teen thinks it was undeserved. They're irritated.",
    ],
    lowkey: [
      "Mr. Davis's grade did not go the way your teen hoped. They're annoyed and want you on their side for a minute.",
      "Grade came back ugly. Your teen says unfair. They're not whispering about it.",
    ],
    broiler: [
      "Mr. Davis dropped the grade and your teen has declared the entire grading system a scam. They're mad, they think it was unfair, and they want you on their side before the \"did you study?\" speech starts.",
      "The grade got cooked and your teen has already held a one-person press conference about it. Official position: Mr. Davis did them dirty. Hear them out before the homework monologue starts.",
    ],
  },
  "going-out": {
    "full-send": [
      "Your teen wants to go to Maya's tonight because everyone is going. They're calling it not a party, and they do not want to be the one left out.",
      "FOMO, plain: friends will be at Maya's, your teen wants in, and they're pre-arguing the party question.",
    ],
    landit: [
      "Your teen wants to go to Maya's tonight because friends will be there. They're saying it's a hangout, not a party.",
      "The ask is simple: go to Maya's with the group. They want a yes.",
    ],
    lowkey: [
      "Your teen wants to go to Maya's because everyone is going. They're calling it not a party. Classic.",
      "Friends are gathering at Maya's. Your teen hopes they can go too.",
    ],
    broiler: [
      "Everyone is going to Maya's, your teen cannot stand being left on read by real life, and \"it's not even a party\" is doing Olympic-level work. They want permission.",
      "FOMO is driving, Maya's is the venue, and your teen already wrote the closing argument. They want to go.",
    ],
  },
  dishes: {
    "full-send": [
      "Your teen is saying they do not care and they are not doing the dishes right now. Blunt no. The sink is still sitting there.",
      "Dishes just got declined. Your teen is digging in. That's the message.",
    ],
    landit: [
      "Your teen is refusing the dishes for now. The chore is still there.",
      "This is a no on dishes right now. They're pushing back, not confused.",
    ],
    lowkey: [
      "Dishes are a no at the moment. Your teen is brushing it off.",
      "Your teen does not want to do the dishes right now. Short answer. Same sink.",
    ],
    broiler: [
      "The dishes lost, your teen left the chat, and \"idc\" is the whole legal defense. The sink remains undefeated and frankly smug.",
      "Your teen declined the dishes like it was a timeshare pitch. The sponge is still unemployed, the plates are thriving, and \"idc\" is doing all the legal work.",
    ],
  },
  pickup: {
    "full-send": [
      "Your teen wants to know what you're doing later and is asking you to pick them up. Ride request. Casual opener. Same ask.",
      "They're checking your plans, then asking for a pickup. Practical ask, teen packaging.",
    ],
    landit: [
      "Your teen wants to know if you can pick them up later.",
      "This is a ride request. They want you to come get them.",
    ],
    lowkey: [
      "Your teen is checking in and hoping you can pick them up later.",
      "They want a ride later. The casual wording is doing a lot of hiding.",
    ],
    broiler: [
      "\"Wyd later\" is not small talk. It's the trailer. The movie is: can you come get me.",
      "Your teen opened with vibes and closed with logistics. They need a pickup. The small talk was a decoy.",
    ],
  },
};

const GENERIC: ModeLines = {
  "full-send": [
    "Blunt version: {gloss} That's what your teen actually said, minus the fog.",
    "No sugar: {gloss} The slang was packaging. That's the point.",
  ],
  landit: [
    "What they mean: {gloss}",
    "Grounded read: {gloss}",
  ],
  lowkey: [
    "Short version: {gloss} That's the text, unimpressed.",
    "{gloss} Teen shorthand. Same ask.",
  ],
  broiler: [
    "Dad translation, no fog machine: {gloss} The slang was doing parkour. The meaning was sitting right there.",
    "Parent reality check: {gloss} Read the drama, laugh once, then deal with the actual ask.",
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
