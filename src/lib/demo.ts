import { demoCringe, type RewriteResult } from "./cringe";
import { demoTeenToParent } from "./demo-teen";
import type { Direction, ModeId, SpiceLevel } from "./modes";

type Intent =
  | "clean-room"
  | "phone-sleep"
  | "wet-towels"
  | "dinner"
  | "homework"
  | "dishes"
  | "trash"
  | "volume"
  | "laundry"
  | "curfew"
  | "shower"
  | "game"
  | "generic";

type ModeLines = Record<ModeId, string[]>;

const LINES: Record<Exclude<Intent, "generic">, ModeLines> = {
  "clean-room": {
    "full-send": [
      "your room is not a bedroom, it's a hostage situation with socks. clean it before dinner. the debate is closed.",
      "the floor lost. clean the room before dinner. I'm not negotiating with a laundry pile.",
      "the mess already had its turn. clean the room before dinner. I'm not asking twice.",
    ],
    landit: [
      "Clean the room before dinner. That's the whole message.",
      "Room gets cleaned before we eat. No speech attached.",
      "Clean your room before dinner. Done talking.",
    ],
    lowkey: [
      "wild how the floor went missing. find it before dinner.",
      "the laundry is winning. I'd like the room back before dinner.",
      "room's doing a bit. wrap it up before dinner.",
    ],
    broiler: [
      "I opened your door and the floor filed a missing persons report. The sock pile has a mayor and a timeshare. Clean that disaster before dinner — this is not a bedroom, it's a biohazard with a charger and a dream.",
      "your room looks like a suitcase lost a custody battle with a thrift store. Clean it before dinner. The laundry started a civilization and I am not paying it rent.",
      "be so for real, a health inspector would shut this room down and start a podcast about it. Clean the room before dinner. I am not eating next to a crime scene with a charger.",
    ],
  },
  "phone-sleep": {
    "full-send": [
      "phone down. sleep. the algorithm will still be mid in the morning, and so will you if you keep scrolling.",
      "it's late. the phone is not a personality. put it down and go to sleep.",
      "scroll time is over. phone down, lights out. argue with the algorithm tomorrow.",
    ],
    landit: [
      "Phone down. Sleep. We're done negotiating with the screen.",
      "Put the phone down and go to sleep.",
      "Phone down. Lights out. That's it.",
    ],
    lowkey: [
      "the phone will survive one night without you. sleep.",
      "bold of the screen to still be winning. phone down.",
      "late. phone down. tomorrow can wait, and so can the group chat.",
    ],
    broiler: [
      "the phone is not your emotional support rectangle and 1am is not a personality. put it down and sleep before your eyeballs unionize. lock in. lights out.",
      "be so for real, the group chat will still be mid at breakfast. phone down and go to sleep. 1am scrolling is not a personality, and the Wi-Fi is embarrassed.",
      "you are not winning a staring contest with a rectangle. put it down and sleep or tomorrow-you is cooked and I will not be taking questions from the pillow.",
    ],
  },
  "wet-towels": {
    "full-send": [
      "wet towels on the couch is crazy work. claim them, hang them, give the furniture its life back.",
      "the couch is not a drying rack. whoever owns these towels, come collect the swamp.",
      "wet towels on the couch is a no. hang them up. the furniture is done hosting.",
    ],
    landit: [
      "Wet towels are on the couch. Hang them up.",
      "Couch has wet towels on it. Put them where they belong.",
      "Hang up the wet towels. Couch is not the hook.",
    ],
    lowkey: [
      "the couch filed a complaint. wet towels, relocate yourselves.",
      "funny how the towels found the one dry couch. hang them up.",
      "couch is damp and unimpressed. towels belong on a hook.",
    ],
    broiler: [
      "who turned the couch into a spa for wet towels. The cushions are filing a class action. Come get your swamp cloths and hang them up before the sofa unionizes.",
      "the couch is not a drying rack, a crime scene, or a personality. Wet towels, now. I am not living in a mildew side quest with throw pillows.",
      "be so for real, those towels are marinating the sofa like it owes them money. Collect your evidence and hang them up. The couch deserves a lawyer.",
    ],
  },
  dinner: {
    "full-send": [
      "dinner's ready. downstairs. the plate is not delivering itself and I am not sending a search party.",
      "food's up. come eat before I start treating your portion like a rumor.",
      "dinner is ready. downstairs. now. I am not sending a search party up those stairs.",
    ],
    landit: [
      "Dinner's ready. Come down and eat.",
      "Food's on the table. Come eat.",
      "Dinner is ready. Come down.",
    ],
    lowkey: [
      "dinner's ready. the plate is starting to take it personally.",
      "food's up. come downstairs before it files a missing persons report.",
      "dinner bell. downstairs. the food is not climbing the stairs.",
    ],
    broiler: [
      "dinner is ready and I am not DoorDashing it up the stairs like you pay rent in vibes. Come down before your plate gets adopted by someone with better timing.",
      "the food is hot, the stairs still work, and I am not your personal elevator. Come down and eat. The plate has been waiting longer than your last excuse.",
      "dinner has been ready and you are still upstairs like the plate owes you money. Downstairs. Now. Eat. This is not a tasting menu with a dress code.",
    ],
  },
  homework: {
    "full-send": [
      "homework first, then game. the lobby will survive. the assignment will not do itself.",
      "game after homework. that's the order. lock in.",
      "finish the work, then disappear into the lobby. not the other way around.",
    ],
    landit: [
      "Homework first. Then you can game.",
      "Finish the homework before you play.",
      "Work first. Game after.",
    ],
    lowkey: [
      "funny how the game loaded faster than the homework. work first.",
      "the lobby can wait one assignment. then you're free.",
      "homework first. the game will still be mid later.",
    ],
    broiler: [
      "the game is not writing your essay and neither is vibes. Homework first, then you can go get cooked in ranked. Lock in. XP is not a GPA.",
      "be so for real, the lobby will not attend parent-teacher night for you. Finish the homework, then the game can have you back.",
      "you are not speedrunning chores and skipping the actual assignment. Homework first. Then game. This is not a debate, it's a loading screen with consequences.",
    ],
  },
  dishes: {
    "full-send": [
      "those dishes are not washing themselves. sink. soap. now.",
      "the sink is crowded and I'm not running a ceramic museum. do the dishes.",
      "the dishes are not a rumor. sink. soap. now. I'm not running a ceramic museum.",
    ],
    landit: [
      "Do the dishes.",
      "Dishes need doing. Handle them.",
      "Wash the dishes.",
    ],
    lowkey: [
      "the sink is getting confident. dishes.",
      "funny how the plates stayed. knock them out.",
      "dishes are still there. shocking. handle them.",
    ],
    broiler: [
      "the sink is not a museum and those dishes are not aging into wine. Wash them. I am not running a science experiment in ceramic.",
      "the sponge is right there and the pile is getting confident. Do the dishes before they start paying rent and asking for Wi-Fi.",
      "your plate did not volunteer to fossilize in the sink. Dishes. Now. Lock in with the soap before the fork starts a podcast.",
    ],
  },
  trash: {
    "full-send": [
      "trash is full. take it out before it starts making decisions.",
      "bag's ready. trash run. the bin is not a roommate.",
      "take the trash out. we're not living with a monument.",
    ],
    landit: [
      "Take the trash out.",
      "Trash is full. Take it out.",
      "Trash needs to go out.",
    ],
    lowkey: [
      "the trash bag is getting ambitious. take it out.",
      "bin's full. wild. trash run.",
      "the garbage noticed nobody moved it. your turn.",
    ],
    broiler: [
      "the trash is one banana peel away from becoming a roommate with opinions. Take it out. I am not negotiating with a bag.",
      "be so for real, that bin is overflowing like it pays bills. Take the trash out before it starts a podcast and asks for a key.",
      "the garbage is not a personality and it is not staying. Take it out. Lock in for thirty seconds. The bag already packed.",
    ],
  },
  volume: {
    "full-send": [
      "volume down. the whole house does not need the concert.",
      "love the song, hate the earthquake. turn it down.",
      "music's loud enough to file a noise complaint. bring it down.",
    ],
    landit: [
      "Turn the volume down.",
      "Music's too loud. Lower it.",
      "Volume down. The house needs to think.",
    ],
    lowkey: [
      "great playlist. the walls disagree. volume down a notch.",
      "I can hear the bass in my bones. ease it down.",
      "indoor volume exists. try it.",
    ],
    broiler: [
      "I can hear your playlist in my bones and I did not buy tickets. Volume down. This is a house, not a festival with a snack table.",
      "the neighbors just learned every lyric and they did not ask for the deluxe edition. Turn it down. Lock in on indoor volume.",
      "your speaker is doing the most and my patience is doing the least. Volume down. The song will survive. My coffee will not.",
    ],
  },
  laundry: {
    "full-send": [
      "laundry's waiting. wash it before the chair becomes a closet.",
      "clothes need a cycle, not a chair. handle the laundry.",
      "washer's free. laundry. the pile does not get a vote.",
    ],
    landit: [
      "Do your laundry.",
      "Laundry needs doing. Handle it.",
      "Move the laundry along.",
    ],
    lowkey: [
      "the chair is not a dresser. laundry.",
      "clothes have been 'about to be washed' for a while. cycle time.",
      "laundry's ready. the pile is not.",
    ],
    broiler: [
      "your laundry is not a sculpture and the chair is not a dresser. Wash it. I am not living with a cotton landslide and a folding chair hostage situation.",
      "those clothes have been 'about to be washed' since last season. Laundry. Now. Lock in. The hamper filed a missing persons report.",
      "the pile started charging admission. Do the laundry before it opens a gift shop.",
    ],
  },
  curfew: {
    "full-send": [
      "be home on time. text if anything shifts. that's the whole deal.",
      "curfew still exists. be home when you said, and ping me if you're late.",
      "have fun, then come home on time. 'omw' is not a timestamp.",
    ],
    landit: [
      "Be home on time. Text if plans change.",
      "Have a good time. Be home by curfew.",
      "Home on time. A text if you're late is enough.",
    ],
    lowkey: [
      "have fun. the clock still works. home on time.",
      "curfew is still a thing. wild, I know. text if you're late.",
      "enjoy it. be home when you said.",
    ],
    broiler: [
      "curfew is not a suggestion and 'omw' is not a time. Be home when you said, or text me like a person who owns a phone.",
      "go have fun, then come home on time. Late with no text and tomorrow's plans are cooked. Lock in.",
      "the clock is not delulu and neither am I. Home on time. Communication if it slips. That's the whole plot, no sequel.",
    ],
  },
  shower: {
    "full-send": [
      "shower. the 'I'll do it later' arc is cancelled.",
      "go shower. the day is over and so is the excuse.",
      "shower, then the night is yours. not the other way around.",
    ],
    landit: [
      "Take a shower.",
      "Shower. Then you're free.",
      "Time to shower.",
    ],
    lowkey: [
      "the towel is waiting. shower.",
      "bold of 'later' to still be the plan. shower.",
      "day's done. shower would close it out.",
    ],
    broiler: [
      "the 'I'll shower later' arc has been renewed for too many seasons. Go shower. This is a wellness intervention with soap and a cancelled timeslot.",
      "be so for real, the towel is waiting and so is basic civilization. Shower. Lock in. You'll survive the water.",
      "I am not asking for a spa day. I am asking for a shower. Go. The bathroom is not a rumor.",
    ],
  },
  game: {
    "full-send": [
      "pause the game. I need you for a minute. the lobby will survive.",
      "hit pause. real life is pinging you.",
      "game can wait one beat. pause it and come here.",
    ],
    landit: [
      "Pause the game. I need you for a minute.",
      "Pause and come here.",
      "Pause. Then you can jump back in.",
    ],
    lowkey: [
      "the match can wait one minute. pause.",
      "pause when you hit a safe spot. I need you.",
      "headset off for a second. then back to getting cooked.",
    ],
    broiler: [
      "the lobby will survive without you for sixty seconds. Pause the game. I am not competing with a headset for custody of your attention.",
      "I have said your name in three languages and the game is still winning. Pause. Come here. Then you can go get cooked again.",
      "hit pause before I start speaking in patch notes. I need you for a minute. The ranked match is not your legal guardian.",
    ],
  },
};

const GENERIC: ModeLines = {
  "full-send": [
    "{ask}. that's the ask. no debate, no TED talk.",
    "full send: {ask}. lock in. we're good.",
    "{ask}. saying it once, in a font you'll actually open.",
  ],
  landit: [
    "{ask}. That's it.",
    "{ask}. No speech.",
    "{ask}. Done.",
  ],
  lowkey: [
    "anyway. {ask}.",
    "just saying: {ask}.",
    "{ask}. I'll wait.",
  ],
  broiler: [
    "be so for real: {ask}. I am not sending a second TED talk. lock in.",
    "why is this still a conversation. {ask}. the bit is over.",
    "{ask}. that's the plot. do the thing before I start narrating it like a nature documentary with a budget cut.",
  ],
};

function detectIntent(message: string): Intent {
  const text = message.toLowerCase();
  if (/(clean|tidy|pick up|mess).*(room)|room.*(clean|tidy|mess|disaster)/.test(text)) {
    return "clean-room";
  }
  if (/(phone|screen).*(sleep|bed|night)|((go to|get some) sleep)|put your phone down/.test(text)) {
    return "phone-sleep";
  }
  if (/towel/.test(text) && /(wet|couch|sofa|floor)/.test(text)) {
    return "wet-towels";
  }
  if (/(dinner|food).*(ready|downstairs|table)|come downstairs|come eat/.test(text)) {
    return "dinner";
  }
  if (/homework|assignment|study/.test(text)) {
    return "homework";
  }
  if (/dish|sink|plates?/.test(text)) {
    return "dishes";
  }
  if (/trash|garbage|rubbish|bin/.test(text)) {
    return "trash";
  }
  if (/volume|loud|turn (it|the music) down|music/.test(text)) {
    return "volume";
  }
  if (/laundry|washer|clothes/.test(text)) {
    return "laundry";
  }
  if (/curfew|be home|come home/.test(text)) {
    return "curfew";
  }
  if (/shower|bath/.test(text)) {
    return "shower";
  }
  if (/(pause|get off|stop).*(game|gaming)|video game|xbox|playstation/.test(text)) {
    return "game";
  }
  return "generic";
}

function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)] as T;
}

function softenAsk(message: string): string {
  return message
    .trim()
    .replace(/^(please\s+|hey[, ]+|listen[, ]+|i need you to\s+|you need to\s+|you have to\s+)/i, "")
    .replace(/[.!?]+$/, "")
    .replace(/^\w/, (char) => char.toLowerCase());
}

function applySpice(text: string, mode: ModeId, spice: SpiceLevel): string {
  if (spice === "standard") return text;
  if (spice === "mild") {
    return text
      .replace(/\b(bestie|bestie,)\s*/gi, "")
      .replace(/\bno because\s+/gi, "")
      .replace(/\block in\.?\s*/gi, "")
      .replace(/\s{2,}/g, " ")
      .trim();
  }
  if (mode === "landit") {
    return text;
  }
  if (mode === "broiler") {
    return `${text} No second warning.`;
  }
  return `${text} For real.`;
}

export function demoRewrite(
  message: string,
  mode: ModeId,
  spice: SpiceLevel,
  direction: Direction = "parent-to-teen",
): RewriteResult {
  if (direction === "teen-to-parent") {
    return {
      text: demoTeenToParent(message, mode, spice),
      ...demoCringe(mode, spice, direction, message),
    };
  }

  const intent = detectIntent(message);
  const ask = softenAsk(message);
  const pool = intent === "generic" ? GENERIC[mode] : LINES[intent][mode];
  const raw = pick(pool).replaceAll("{ask}", ask);
  return {
    text: applySpice(raw, mode, spice),
    ...demoCringe(mode, spice, direction, message),
  };
}
