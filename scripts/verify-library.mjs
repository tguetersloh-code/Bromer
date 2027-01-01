import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parentProbes, teenProbes } from "./stress-phrases.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const modes = ["full-send", "landit", "lowkey", "broiler"];
const banned = [/no ted talk/i, /that's the ask/i, /saying it once/i, /lock in\. we're good/i];
const wrappers = [
  /they are telling you this/i,
  /, basically\b/i,
  /say the plain meaning and drop the slang/i,
  /keep that meaning and skip the slang fog/i,
  /\bavoid\b.+\bi mean it\b/i,
  /no stalling/i,
  /the excuses already lost/i,
  /, yeah\.?$/i,
  /that rule is not a suggestion/i,
  /slang was doing parkour/i,
  /meaning was sitting still/i,
];
const canned = [
  /The point is/i,
  /Dad caught the/i,
  /\bHandle \w+/i,
  /comes first/i,
  /\bSay the \w+/i,
  /Still need the/i,
  /^quick one[,:]/i,
  /Clear on/i,
  /Dad heard/i,
  /\bin short\b/i,
  /Still open:/i,
  /\bDo \w+ now\b/i,
  /Skip forgetting/i,
  /\bIm /,
  /\$\{hook\}/,
  /\bDon't forgetting\b/i,
];

function shortEndingRepeats(input, output) {
  const sentences = output.trim().split(/(?<=[.!?])\s+/).filter(Boolean);
  const last = sentences[sentences.length - 1] || "";
  const words = last.replace(/[^A-Za-z0-9'\s]/g, " ").trim().split(/\s+/).filter(Boolean);
  if (words.length === 0 || words.length > 4) return false;
  const stop = new Set(["the", "and", "for", "you", "your", "that", "this", "with", "from", "they", "them", "have", "just"]);
  const content = input.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((word) => word.length > 3 && !stop.has(word));
  const earlier = sentences.slice(0, -1).join(" ");
  return content.some((word) => new RegExp(`\\b${word}\\b`, "i").test(last) && new RegExp(`\\b${word}\\b`, "i").test(earlier));
}

function glossAlternative(input, output) {
  return /\bor\b/i.test(output) && !/\bor\b/i.test(input);
}

function load(name) {
  return JSON.parse(readFileSync(join(root, "src", "data", name), "utf8"));
}

function assertLibrary(entries, direction) {
  if (entries.length < 1000) {
    throw new Error(`${direction} count is ${entries.length}, expected at least 1000`);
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
      if (banned.some((pattern) => pattern.test(text)) || wrappers.some((pattern) => pattern.test(text))) {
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

const qualityPhrases = new Set([
  "brush your teeth",
  "time for bed",
  "where are you",
  "who are you with",
  "please stop yelling",
  "drive safe",
  "can you help me with the groceries",
  "we need to leave in ten minutes",
  "can you pick me up from practice",
  "I forgot my lunch",
  "my friends are coming over",
  "I need money for gas",
  "leave me alone",
  "you never listen",
  "the wifi is down",
  "I passed the test",
  "pick up your clothes",
  "can you walk the dog",
  "stop scrolling and go to sleep",
  "did you finish your homework",
  "please be home by ten",
  "we are leaving in five minutes",
  "can I go to the mall",
  "left me on read",
  "he has no rizz",
  "bet that",
  "gyatt",
  "skibidi",
  "fanum tax",
  "sigma",
]);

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
  {
    direction: "teen-to-parent",
    mode: "landit",
    message: "that drip is tight",
    mustInclude: [/outfit|style|sharp|clothes/i],
    mustNotInclude: [/money/i],
  },
  {
    direction: "teen-to-parent",
    mode: "full-send",
    message: "your fit is clean",
    mustInclude: [/outfit|fit|sharp|style/i],
    mustNotInclude: [/pay someone to clean|chore/i],
  },
  {
    direction: "teen-to-parent",
    mode: "lowkey",
    message: "those kicks are fire",
    mustInclude: [/shoe|kicks/i],
    mustNotInclude: [/^What they mean: K\.?$/i],
  },
  {
    direction: "teen-to-parent",
    mode: "landit",
    message: "I'm tight rn",
    mustInclude: [/annoyed|mad|angry/i],
    mustNotInclude: [/money/i],
  },
  {
    direction: "teen-to-parent",
    mode: "landit",
    message: "money is tight rn",
    mustInclude: [/money|short/i],
  },
  {
    direction: "teen-to-parent",
    mode: "full-send",
    message: "no cap this food is bussin",
    mustInclude: [/food|good/i],
  },
  {
    direction: "teen-to-parent",
    mode: "broiler",
    message: "my teacher is tweaking",
    mustInclude: [/overreact|irrational|tweaking/i],
  },
  {
    direction: "teen-to-parent",
    mode: "landit",
    message: "he fumbled so hard",
    mustInclude: [/messed up|opportunity|fumble/i],
  },
  {
    direction: "teen-to-parent",
    mode: "lowkey",
    message: "stop yapping",
    mustInclude: [/talk/i],
  },
  {
    direction: "teen-to-parent",
    mode: "full-send",
    message: "I'm cooked on this math test",
    mustInclude: [/trouble|badly|cooked|test/i],
  },
  {
    direction: "teen-to-parent",
    mode: "landit",
    message: "she ghosted me",
    mustInclude: [/ignor|reply|ghost/i],
  },
  {
    direction: "teen-to-parent",
    mode: "landit",
    message: "bet I'll be home at 10",
    mustInclude: [/home/i, /10/],
    mustNotInclude: [/like 20|in like 20/i],
  },
  {
    direction: "parent-to-teen",
    mode: "full-send",
    message: "Can you Venmo me is not happening. Make a budget.",
    mustInclude: [/budget/i],
    mustNotInclude: [/Real talk/i],
  },
  {
    direction: "teen-to-parent",
    mode: "lowkey",
    message: "that's mid",
    mustInclude: [/mediocre|mid/i],
  },
  {
    direction: "teen-to-parent",
    mode: "full-send",
    message: "he's got mad rizz",
    mustInclude: [/charm|rizz/i],
  },
  {
    direction: "parent-to-teen",
    mode: "landit",
    message: "nice outfit",
    mustInclude: [/fit|outfit|drip|clean/i],
  },
  {
    direction: "parent-to-teen",
    mode: "full-send",
    message: "where are you right now",
    mustInclude: [/where/i],
  },
  {
    direction: "parent-to-teen",
    mode: "landit",
    message: "clean your room",
    mustInclude: [/room|clean/i],
    mustNotInclude: [/dinner/i],
  },
  {
    direction: "parent-to-teen",
    mode: "lowkey",
    message: "you're late",
    mustInclude: [/late/i],
  },
  {
    direction: "parent-to-teen",
    mode: "full-send",
    message: "I really like this song",
    mustInclude: [/song|track|fire|slaps|hits/i],
    mustNotInclude: [/money|venmo|allowance|budget|chore|curfew/i],
  },
  {
    direction: "parent-to-teen",
    mode: "landit",
    message: "That movie was really good",
    mustInclude: [/movie|film|show/i],
    mustNotInclude: [/money|chore|curfew/i],
  },
  {
    direction: "parent-to-teen",
    mode: "full-send",
    message: "This dinner is delicious",
    mustInclude: [/food|dinner|bussin|hits/i],
    mustNotInclude: [/money|chore|curfew/i],
  },
  {
    direction: "parent-to-teen",
    mode: "landit",
    message: "You look great",
    mustInclude: [/fit|outfit|drip|look/i],
    mustNotInclude: [/money|chore|curfew/i],
  },
  {
    direction: "parent-to-teen",
    mode: "full-send",
    message: "Good job today",
    mustInclude: [/good job|locked|W|proud|business/i],
    mustNotInclude: [/money|chore|curfew/i],
  },
  {
    direction: "parent-to-teen",
    mode: "landit",
    message: "I'm proud of you",
    mustInclude: [/proud|good job|W/i],
    mustNotInclude: [/money|chore|curfew/i],
  },
  {
    direction: "parent-to-teen",
    mode: "broiler",
    message: "That's hilarious",
    mustInclude: [/funny|hilarious|laugh/i],
    mustNotInclude: [/money|chore|curfew/i],
  },
  {
    direction: "parent-to-teen",
    mode: "lowkey",
    message: "You're funny",
    mustInclude: [/funny/i],
    mustNotInclude: [/money|chore|curfew/i],
  },
  {
    direction: "parent-to-teen",
    mode: "full-send",
    message: "I'm so tired",
    mustInclude: [/tired|cooked|sleep|battery|energy/i],
    mustNotInclude: [/money|chore|curfew/i],
  },
  {
    direction: "parent-to-teen",
    mode: "landit",
    message: "I don't understand what you mean",
    mustInclude: [/understand|confused|mean/i],
    mustNotInclude: [/money|chore|curfew/i],
  },
  {
    direction: "teen-to-parent",
    mode: "landit",
    message: "lowkey obsessed with this song",
    mustInclude: [/song|track|music/i],
    mustNotInclude: [/outside|bus|money/i],
  },
  {
    direction: "teen-to-parent",
    mode: "landit",
    message: "your whip is clean",
    mustInclude: [/car|whip|sharp/i],
    mustNotInclude: [/chore|have the car/i],
  },
  {
    direction: "teen-to-parent",
    mode: "landit",
    message: "she ate that",
    mustInclude: [/well|good|great/i],
    mustNotInclude: [/slice|dinner|\beat\b/i],
  },
  {
    direction: "teen-to-parent",
    mode: "landit",
    message: "that's so fire",
    mustInclude: [/good|great|fire/i],
    mustNotInclude: [/pull up|weird/i],
  },
  {
    direction: "teen-to-parent",
    mode: "landit",
    message: "no cap that was crazy",
    mustInclude: [/wild|crazy|mean/i],
    mustNotInclude: [/home soon|curfew/i],
  },
  {
    direction: "teen-to-parent",
    mode: "landit",
    message: "bet",
    mustInclude: [/deal|sounds good|agree/i],
    mustNotInclude: [/30 more minutes|curfew/i],
  },
  {
    direction: "teen-to-parent",
    mode: "landit",
    message: "sorry I'm late",
    mustInclude: [/late|sorry/i],
    mustNotInclude: [/bus|lying/i],
  },
  {
    direction: "teen-to-parent",
    mode: "landit",
    message: "I failed the quiz",
    mustInclude: [/fail/i],
    mustNotInclude: [/forgot/i],
  },
  {
    direction: "teen-to-parent",
    mode: "landit",
    message: "nothing to do",
    mustInclude: [/bored|nothing to do/i],
    mustNotInclude: [/eat|hungry|food/i],
  },
  {
    direction: "teen-to-parent",
    mode: "landit",
    message: "love you",
    mustInclude: [/love/i],
    mustNotInclude: [/short message|guessing/i],
  },
  {
    direction: "teen-to-parent",
    mode: "landit",
    message: "thanks dad",
    mustInclude: [/thank/i],
    mustNotInclude: [/short message|guessing/i],
  },
  {
    direction: "teen-to-parent",
    mode: "landit",
    message: "I'm bored",
    mustInclude: [/bored/i],
    mustNotInclude: [/short message|guessing|eat/i],
  },
  {
    direction: "teen-to-parent",
    mode: "landit",
    message: "ok boomer",
    mustInclude: [/teas|old-fashioned|boomer/i],
    mustNotInclude: [/short message|guessing/i],
  },
  {
    direction: "parent-to-teen",
    mode: "landit",
    message: "happy birthday",
    mustInclude: [/birthday/i],
    mustNotInclude: [/money|spent/i],
  },
  {
    direction: "parent-to-teen",
    mode: "landit",
    message: "I love you",
    mustInclude: [/love/i],
    mustNotInclude: [/grounded|consequence/i],
  },
  {
    direction: "parent-to-teen",
    mode: "landit",
    message: "I miss you",
    mustInclude: [/miss/i],
    mustNotInclude: [/bus|morning/i],
  },
  {
    direction: "parent-to-teen",
    mode: "landit",
    message: "how was school",
    mustInclude: [/school/i],
    mustNotInclude: [/on time|late/i],
  },
  {
    direction: "parent-to-teen",
    mode: "landit",
    message: "this song is great",
    mustInclude: [/song|track|slaps|hits|fire/i],
    mustNotInclude: [/friends|plan|secret/i],
  },
  {
    direction: "parent-to-teen",
    mode: "landit",
    message: "you did great",
    mustInclude: [/great|good|W/i],
    mustNotInclude: [/friends|plan|secret/i],
  },
  ...everydayCases(),
  ...probeCases(),
];

function probeCases() {
  const wrapper = /lock that in|hard truth:|short version:|real talk:|handle it now|please handle this|the slang was loud/i;
  const cases = [];
  for (const [direction, probes] of [
    ["parent-to-teen", parentProbes],
    ["teen-to-parent", teenProbes],
  ]) {
    for (const message of probes) {
      for (const mode of ["full-send", "landit", "lowkey", "broiler"]) {
        cases.push({
          direction,
          mode,
          message,
          rejectEcho: true,
          mustNotInclude: [wrapper, /^Get .+ done/i],
        });
      }
    }
  }
  return cases;
}

function everydayCases() {
  const parent = [
    ["dinner is ready", /food|dinner|eat|table/i],
    ["do your homework", /homework|schoolwork|assignment/i],
    ["come home now", /home|back/i],
    ["be safe", /safe|yourself|check/i],
    ["merry christmas", /christmas|holiday/i],
    ["your room is a disaster", /room|mess|clean|disaster/i],
    ["good morning", /morning|up|moving/i],
    ["good night", /night|sleep|lights/i],
    ["call me", /call|ring/i],
    ["text me when you get there", /text|ping|land|arrive/i],
    ["put your shoes on", /shoe/i],
    ["turn off the lights", /light/i],
    ["take a shower", /shower/i],
    ["brush your teeth", /teeth|brush/i],
    ["wash your hands", /hand|soap|wash/i],
    ["don't be late", /late|time/i],
    ["drive carefully", /drive|road|car/i],
    ["eat your vegetables", /veg|green/i],
    ["go to bed", /bed|sleep/i],
    ["wake up", /up|alarm|day/i],
    ["clean the kitchen", /kitchen|clean|counter/i],
    ["take out the trash", /trash|bag/i],
    ["I need to talk to you", /talk|conversation|word/i],
    ["where is your phone", /phone/i],
    ["stop yelling", /yell|volume|talk/i],
    ["have a good day", /day/i],
    ["turn that music down", /music|volume/i, [/toast|school/i]],
    ["I'm disappointed", /disappoint/i],
    ["that was a good game", /game/i],
    ["the weather is nice today", /weather|sky/i],
    ["let's go get ice cream", /ice cream/i],
    ["don't forget your lunch", /lunch/i],
    ["see you soon", /soon|bit|catch/i],
    ["what do you want for dinner", /eat|dinner|want/i, [/come eat|food's ready|pull up/i], true],
    ["put your phone away", /phone/i, [/toast/i]],
    ["call me when you get there", /call|ring/i, [/\btext\b/i]],
    ["text me when you land", /text|ping/i, [/\bcall\b|school/i]],
    ["time for bed", /bed|sleep/i],
    ["where are you", /where/i, null, true],
    ["who are you with", /who/i, null, true],
    ["please stop yelling", /yell|volume|voice/i],
    ["drive safe", /drive|road|car/i],
    ["can you help me with the groceries", /grocer/i],
    ["we need to leave in ten minutes", /ten|leave|leaving/i],
    ["pick up your clothes", /cloth/i],
    ["can you walk the dog", /dog/i],
    ["stop scrolling and go to sleep", /sleep|scroll/i],
    ["did you finish your homework", /homework/i, [/homework first|finish the homework, then/i], true],
    ["please be home by ten", /ten/i],
    ["we are leaving in five minutes", /five/i],
  ];
  const teen = [
    ["I'm dead", /hilarious|laugh|funny|joke/i],
    ["we outside", /out|hang|ready/i],
    ["can you come get me", /ride|pick|get them/i],
    ["I'm omw", /way|moving|coming/i],
    ["wyd", /doing|check|up to/i],
    ["nvm", /mind|forget|dropping|question/i],
    ["my bad", /mistake|bad|sorry|messed/i],
    ["I'm outside", /outside|door|curb|waiting/i],
    ["I'm hungry", /hungry|food|snack/i],
    ["I'm tired", /tired|rest|sleep|battery/i],
    ["leave me alone", /space|alone|minute/i],
    ["I don't care", /care|shrug|brush/i],
    ["that's crazy", /wild|crazy|shock/i],
    ["no way", /believe|surprised|disbelief/i],
    ["I'm fine", /fine|okay|ok/i],
    ["I'm home", /home|arrived/i],
    ["running late", /late|behind/i],
    ["I forgot", /forgot|forget/i],
    ["can I go out", /go|permission|out/i],
    ["call me", /call|ring|voice/i],
    ["pick me up", /ride|pick/i],
    ["on my way", /way|moving/i],
    ["never mind", /mind|forget|drop/i],
    ["I'm down", /in|willing|agree/i],
    ["I'm not coming home tonight", /home|tonight/i],
    ["my phone died", /phone|battery/i],
    ["can I stay at Jake's", /jake/i, null, true],
    ["the teacher hates me", /teacher/i],
    ["can we get pizza", /pizza/i, null, true],
    ["I'll be there in 5", /5/i],
    ["stop texting me", /text/i],
    ["you're embarrassing", /embarrass/i],
    ["that's so cringe", /cringe|embarrass|awkward/i],
    ["whatever", /dismiss|brush|shrug|done/i],
    ["fine", /fine|reluctant|agree/i],
    ["k", /okay|ok|short/i],
    ["I left my charger at school", /charger/i, [/what they mean|straight version/i]],
    ["the fit goes hard", /outfit|fit/i, [/goes impressive/i]],
    ["it's giving main character", /star|show|attention/i, [/resembles|comes across/i]],
    ["can you pick me up from practice", /practice/i, [/pick from practice practice/i]],
    ["I forgot my lunch", /lunch/i],
    ["my friends are coming over", /friend/i],
    ["I need money for gas", /gas/i, [/excellent|short version/i]],
    ["you never listen", /listen|unheard/i],
    ["the wifi is down", /wifi|internet/i],
    ["I passed the test", /pass/i],
    ["can I go to the mall", /mall/i],
    ["left me on read", /seen|reply|ignored/i, [/insult/i]],
    ["he has no rizz", /no charm|no rizz|not.*charm/i, [/a lot of charm/i]],
    ["bet that", /deal|agree|sounds good|yes/i, [/deal or sounds good that/i]],
    ["gyatt", /looks|body|appearance/i],
    ["skibidi", /slang|cool|weird|meme/i],
    ["fanum tax", /food|bite|snack/i],
    ["sigma", /lone|independent|wolf/i],
  ];
  const built = [];
  for (const [message, must, mustNot, question] of parent) {
    built.push({
      direction: "parent-to-teen",
      mode: "landit",
      message,
      mustInclude: [must],
      mustNotInclude: [
        ...(mustNot ?? []),
        /they mean|what they mean|straight version|short version|an update about|handle the .+ part|lock in on|lock that in|do this now|real talk:|hard truth:|quick one:|debate's closed|handle it now|please handle this|they want a straight answer|slang hid the ask|please deal with|what's the move on|the slang was loud|they made the point in plain words|they're saying \w+ \w+$/i,
      ],
      rejectEcho: true,
      rejectWrappers: true,
      question: Boolean(question),
    });
    if (qualityPhrases.has(message)) {
      for (const mode of modes) {
        built.push({
          direction: "parent-to-teen",
          mode,
          message,
          mustInclude: [must],
          mustNotInclude: [
            ...(mustNot ?? []),
            /they mean|what they mean|straight version|short version|an update about|handle the .+ part|lock in on|lock that in|do this now|real talk:|hard truth:|quick one:|debate's closed|handle it now|please handle this|they want a straight answer|slang hid the ask|please deal with|what's the move on|the slang was loud|they made the point in plain words/i,
          ],
          rejectEcho: true,
          rejectWrappers: true,
          question: Boolean(question),
        });
      }
    }
  }
  for (const [message, must, mustNot, question] of teen) {
    built.push({
      direction: "teen-to-parent",
      mode: "landit",
      message,
      mustInclude: message.includes("charger") && message.includes("school") ? [must, /school/i] : [must],
      mustNotInclude: [
        ...(mustNot ?? []),
        /they mean|what they mean|straight version|short version|an update about|handle the .+ part|lock in on|lock that in|do this now|real talk:|hard truth:|quick one:|debate's closed|handle it now|please handle this|they want a straight answer|slang hid the ask|please deal with|what's the move on|the slang was loud|they made the point in plain words|they're saying \w+ \w+$/i,
      ],
      rejectEcho: true,
      rejectWrappers: true,
      question: Boolean(question),
    });
    if (qualityPhrases.has(message)) {
      for (const mode of modes) {
        built.push({
          direction: "teen-to-parent",
          mode,
          message,
          mustInclude: message.includes("charger") && message.includes("school") ? [must, /school/i] : [must],
          mustNotInclude: [
            ...(mustNot ?? []),
            /they mean|what they mean|straight version|short version|an update about|handle the .+ part|lock in on|lock that in|do this now|real talk:|hard truth:|quick one:|debate's closed|handle it now|please handle this|they want a straight answer|slang hid the ask|please deal with|what's the move on|the slang was loud|they made the point in plain words|they're saying \w+ \w+$/i,
          ],
          rejectEcho: true,
          rejectWrappers: true,
          question: Boolean(question),
        });
      }
    }
  }
  return built;
}

function normalizeEcho(value) {
  return String(value)
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function echoesInput(input, output) {
  const inn = normalizeEcho(input);
  const out = normalizeEcho(output);
  const words = inn.split(" ").filter(Boolean);
  const untagged = out
    .replace(/^(they said|what they mean|lowkey|straight version|blunt read)\s+/, "")
    .replace(/\s+(real talk|and yes i said it with my whole chest)$/, "")
    .trim();
  if (!inn || !out) return false;
  if (untagged === inn) return true;
  const hasInput = ` ${out} `.includes(` ${inn} `);
  if (words.length >= 3 && hasInput) return true;
  if (
    hasInput &&
    /they said|what they mean|lowkey|straight version|blunt read|real talk|whole chest/.test(out)
  ) {
    return true;
  }
  if (
    words.length < 3 &&
    (out === inn || out.startsWith(`${inn} `) || out.endsWith(` ${inn}`)) &&
    /real talk|whole chest|lowkey|they said|what they mean/.test(out)
  ) {
    return true;
  }
  return false;
}

const base = process.env.BROMER_URL || "http://127.0.0.1:3000";

const modeTexts = new Map();

function edge(text, side) {
  const words = text.toLowerCase().replace(/[^a-z0-9\s]/g, " ").trim().split(/\s+/).filter(Boolean);
  if (words.length < 3) return "";
  return side === "prefix" ? words.slice(0, 3).join(" ") : words.slice(-3).join(" ");
}

function repeatsAfterComma(text) {
  const match = text.trim().match(/,\s*([A-Za-z']+)\s*[.!?]*$/);
  if (!match) return false;
  const word = match[1].toLowerCase();
  const before = text.slice(0, match.index).toLowerCase();
  return new RegExp(`\\b${word}\\b`).test(before);
}

function assertVariedOutputs() {
  for (const [mode, texts] of modeTexts) {
    for (const side of ["prefix", "suffix"]) {
      const counts = new Map();
      for (const text of texts) {
        const key = edge(text, side);
        if (!key) continue;
        counts.set(key, (counts.get(key) ?? 0) + 1);
      }
      for (const [key, count] of counts) {
        if (count / texts.length > 0.03) {
          throw new Error(`${mode} ${side} "${key}" appears in ${count}/${texts.length} outputs`);
        }
      }
    }
  }
}

async function runCases() {
  const modeOutputs = new Map();
  for (const testCase of cases) {
    const started = Date.now();
    let response = await fetch(`${base}/api/rewrite`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(testCase),
    });
    let data = await response.json();
    for (let attempt = 0; response.status === 429 && attempt < 6; attempt += 1) {
      await new Promise((resolve) => setTimeout(resolve, 61000));
      response = await fetch(`${base}/api/rewrite`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(testCase),
      });
      data = await response.json();
    }
    const elapsed = Date.now() - started;
    if (!response.ok || !data.text) {
      throw new Error(`Rewrite failed for "${testCase.message}": ${data.error || response.status}`);
    }
    const text = String(data.text);
    if (text.trim().toLowerCase() === testCase.message.trim().toLowerCase()) {
      throw new Error(`Echoed custom input: ${testCase.message}`);
    }
    if (testCase.rejectEcho && echoesInput(testCase.message, text)) {
      throw new Error(`Echoed input with a tag: "${testCase.message}" => ${text}`);
    }
    if (
      testCase.rejectWrappers &&
      /they mean|what they mean|straight version|short version|an update about|handle the .+ part|lock in on|lock that in|do this now|real talk:|hard truth:|quick one:|debate's closed|the slang was loud|they made the point in plain words/i.test(text)
    ) {
      throw new Error(`Wrapper rewrite for "${testCase.message}": ${text}`);
    }
    if (testCase.question && !/[?]/.test(text) && !/\b(asking|want|what|question|vote|pick)\b/i.test(text)) {
      throw new Error(`Question lost its ask: "${testCase.message}" => ${text}`);
    }
    if (testCase.message.toLowerCase().includes("charger") && testCase.message.toLowerCase().includes("school") && !/school/i.test(text)) {
      throw new Error(`Dropped school from charger line: ${text}`);
    }
    if (/^(they said:|what they mean:|lowkey:)/i.test(text.trim()) && echoesInput(testCase.message, text.replace(/^(they said:|what they mean:|lowkey:)\s*/i, ""))) {
      throw new Error(`Prefixed the original input: "${testCase.message}" => ${text}`);
    }
    if (banned.some((pattern) => pattern.test(text)) || wrappers.some((pattern) => pattern.test(text)) || canned.some((pattern) => pattern.test(text))) {
      throw new Error(`Banned tag in custom rewrite: ${text}`);
    }
    if (shortEndingRepeats(testCase.message, text) || glossAlternative(testCase.message, text)) {
      throw new Error(`Canned fallback in custom rewrite: ${text}`);
    }
    if (testCase.mode === "lowkey" && repeatsAfterComma(text)) {
      throw new Error(`Lowkey repeated a keyword: ${text}`);
    }
    modeTexts.set(testCase.mode, [...(modeTexts.get(testCase.mode) ?? []), text]);
    if (typeof data.cringeScore !== "number" || !data.cringeVerdict) {
      throw new Error(`Missing meter fields for "${testCase.message}"`);
    }
    for (const pattern of testCase.mustInclude ?? []) {
      if (!pattern.test(text)) {
        throw new Error(`"${testCase.message}" missed ${pattern}: ${text}`);
      }
    }
    for (const pattern of testCase.mustNotInclude ?? []) {
      if (pattern.test(text)) {
        throw new Error(`"${testCase.message}" wrongly included ${pattern}: ${text}`);
      }
    }
    console.log(
      `[${elapsed}ms] ${testCase.direction} ${testCase.mode} :: ${testCase.message} => ${text}`,
    );
    if (qualityPhrases.has(testCase.message) && testCase.mode !== "broiler") {
      const key = `${testCase.direction}::${testCase.message}`;
      modeOutputs.set(key, [...(modeOutputs.get(key) ?? []), text]);
    }
  }

  for (const [key, outputs] of modeOutputs) {
    const unique = new Set(outputs.map((item) => item.trim().toLowerCase()));
    if (outputs.length >= 3 && unique.size < 3) {
      throw new Error(`Modes were not distinct for ${key}: ${outputs.join(" | ")}`);
    }
  }

  console.log("=== that drip is tight across modes ===");
  const dripOutputs = [];
  for (const mode of modes) {
    let response = await fetch(`${base}/api/rewrite`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: "that drip is tight",
        mode,
        direction: "teen-to-parent",
      }),
    });
    let data = await response.json();
    if (response.status === 429) {
      await new Promise((resolve) => setTimeout(resolve, 61000));
      response = await fetch(`${base}/api/rewrite`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: "that drip is tight",
          mode,
          direction: "teen-to-parent",
        }),
      });
      data = await response.json();
    }
    const text = String(data.text || "");
    if (!/outfit|style|sharp|clothes/i.test(text) || /money/i.test(text)) {
      throw new Error(`drip/${mode} failed: ${text}`);
    }
    dripOutputs.push(text);
    console.log(`${mode}: ${text}`);
  }
  if (new Set(dripOutputs).size < 4) {
    throw new Error("drip translations were not mode-distinct");
  }

  console.log("=== I really like this song across modes ===");
  const songOutputs = [];
  for (const mode of modes) {
    let response = await fetch(`${base}/api/rewrite`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: "I really like this song",
        mode,
        direction: "parent-to-teen",
      }),
    });
    let data = await response.json();
    if (response.status === 429) {
      await new Promise((resolve) => setTimeout(resolve, 61000));
      response = await fetch(`${base}/api/rewrite`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: "I really like this song",
          mode,
          direction: "parent-to-teen",
        }),
      });
      data = await response.json();
    }
    const text = String(data.text || "");
    if (!/song|track|fire|slaps|hits/i.test(text) || /money|venmo|allowance|budget/i.test(text)) {
      throw new Error(`song/${mode} failed: ${text}`);
    }
    songOutputs.push(text);
    console.log(`${mode}: ${text}`);
  }
  if (new Set(songOutputs).size < 4) {
    throw new Error("song translations were not mode-distinct");
  }

  const showcases = [
    ["parent-to-teen", "dinner is ready", /food|dinner|eat|table/i],
    ["parent-to-teen", "do your homework", /homework|schoolwork|assignment/i],
    ["teen-to-parent", "I'm dead", /hilarious|laugh|funny|joke/i],
    ["teen-to-parent", "we outside", /out|hang|ready/i],
    ["teen-to-parent", "can you come get me", /ride|pick|get them/i],
    ["teen-to-parent", "I'm down", /in|willing|agree/i],
    ["teen-to-parent", "I'm not coming home tonight", /home|tonight/i],
    ["teen-to-parent", "my phone died", /phone|battery/i],
    ["teen-to-parent", "can I stay at Jake's", /jake/i],
    ["teen-to-parent", "the teacher hates me", /teacher/i],
    ["teen-to-parent", "can we get pizza", /pizza/i],
    ["teen-to-parent", "I'll be there in 5", /5/i],
    ["teen-to-parent", "stop texting me", /text/i],
    ["teen-to-parent", "you're embarrassing", /embarrass/i],
    ["teen-to-parent", "that's so cringe", /cringe|embarrass|awkward/i],
    ["teen-to-parent", "whatever", /dismiss|brush|shrug|done/i],
    ["teen-to-parent", "fine", /fine|reluctant|agree/i],
    ["teen-to-parent", "k", /okay|ok|short/i],
    ["teen-to-parent", "I left my charger at school", /charger/i],
    ["teen-to-parent", "the fit goes hard", /outfit|great|sharp/i],
    ["teen-to-parent", "it's giving main character", /star|show/i],
    ["parent-to-teen", "turn that music down", /music|volume/i],
    ["parent-to-teen", "I'm disappointed", /disappoint/i],
    ["parent-to-teen", "that was a good game", /game/i],
    ["parent-to-teen", "the weather is nice today", /weather|sky/i],
    ["parent-to-teen", "let's go get ice cream", /ice cream/i],
    ["parent-to-teen", "don't forget your lunch", /lunch/i],
    ["parent-to-teen", "see you soon", /soon|bit|catch/i],
    ["parent-to-teen", "what do you want for dinner", /eat|dinner|want/i],
    ["parent-to-teen", "put your phone away", /phone/i],
    ["parent-to-teen", "call me when you get there", /call|ring/i],
    ["parent-to-teen", "text me when you land", /text|ping/i],
  ];
  for (const [direction, message, must] of showcases) {
    console.log(`=== ${message} across modes ===`);
    const outputs = [];
    for (const mode of modes) {
      let response = await fetch(`${base}/api/rewrite`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, mode, direction }),
      });
      let data = await response.json();
      for (let attempt = 0; response.status === 429 && attempt < 6; attempt += 1) {
        await new Promise((resolve) => setTimeout(resolve, 61000));
        response = await fetch(`${base}/api/rewrite`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message, mode, direction }),
        });
        data = await response.json();
      }
      const text = String(data.text || "");
      if (
        !must.test(text) ||
        echoesInput(message, text) ||
        /they mean|what they mean|straight version|short version|an update about|handle the .+ part|lock in on|goes impressive|resembles or comes across|for the toast|real talk:|handle it now|please handle this|they want a straight answer|slang hid the ask|please deal with|what's the move on|they're saying \w+ \w+$/i.test(text)
      ) {
        throw new Error(`${message}/${mode} failed: ${text}`);
      }
      if (message.includes("charger") && message.includes("school") && !/school/i.test(text)) {
        throw new Error(`${message}/${mode} dropped school: ${text}`);
      }
      if (message.startsWith("call me") && /\btext\b/i.test(text) && !/\b(call|ring)\b/i.test(text)) {
        throw new Error(`${message}/${mode} changed call to text: ${text}`);
      }
      if (message.startsWith("text me") && (/\bcall\b/i.test(text) || /school/i.test(text))) {
        throw new Error(`${message}/${mode} changed the text or invented a place: ${text}`);
      }
      if (wrappers.some((pattern) => pattern.test(text)) || canned.some((pattern) => pattern.test(text)) || shortEndingRepeats(message, text) || glossAlternative(message, text)) {
        throw new Error(`${message}/${mode} used a canned wrapper: ${text}`);
      }
      if (mode === "lowkey" && repeatsAfterComma(text)) {
        throw new Error(`${message}/${mode} repeated a keyword: ${text}`);
      }
      modeTexts.set(mode, [...(modeTexts.get(mode) ?? []), text]);
      outputs.push(text);
      console.log(`${mode}: ${text}`);
    }
    if (new Set(outputs).size < 4) {
      throw new Error(`${message} translations were not mode-distinct`);
    }
  }
}

await runCases();
assertVariedOutputs();
console.log(`Library verification passed: ${parent.length} + ${teen.length} unique entries and expanded slang rewrites.`);
