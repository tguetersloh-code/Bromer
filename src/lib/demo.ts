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
      "yo your room is giving abandoned side quest. clean it before dinner, I'm not asking the laundry pile for permission.",
      "bestie the floor is not a clothing option. clean that room before dinner and we can both pretend this never happened.",
      "your room just failed a vibe check. tidy it before dinner, lock in for like twelve minutes.",
    ],
    landit: [
      "Hey — can you get your room cleaned up before dinner? Thanks.",
      "Room needs a reset before we eat. You've got this.",
      "Quick ask: clean your room before dinner.",
    ],
    "lowkey": [
      "Room's looking a little lived-in. Mind tidying it before dinner?",
      "Tiny request: un-chaos the room before dinner?",
      "The floor called. It wants to be visible again before dinner.",
    ],
    broiler: [
      "bestie your room is not a bedroom, it's a landfill with a charger. I opened the door and my soul left. clean that disaster before dinner — this is not a drill, it's a biohazard with socks.",
      "no because why does your room look like a suitcase exploded and then lost a fight. clean it before dinner. the laundry has started a civilization and I am not paying it rent.",
      "if a health inspector saw your room we'd be on the news. lock in, clear the crime scene, dinner is not happening next to that pile.",
    ],
  },
  "phone-sleep": {
    "full-send": [
      "phone down. sleep. tomorrow-you is already side-eyeing tonight-you.",
      "it's late and the phone is not a personality. put it down and go to sleep, for real.",
      "scroll break is over. phone down, lights out, we can argue with the algorithm tomorrow.",
    ],
    landit: [
      "Phone down and get some sleep. You'll feel better tomorrow.",
      "Hey, time to put the phone down and sleep.",
      "Let's call it. Phone down, lights out.",
    ],
    "lowkey": [
      "The phone can survive one night without you. Sleep?",
      "Tiny nudge: phone down, eyes closed, tomorrow can wait.",
      "It's getting late. Park the phone and let your brain clock out.",
    ],
    broiler: [
      "the phone is not your emotional support rectangle and midnight is not a personality. put it down and sleep before your eyeballs file a complaint. lock in. lights out.",
      "be so for real, the group chat will still be mid in the morning. phone down, go to sleep, your face is buffering.",
      "you are not winning a staring contest with a rectangle. put it down and sleep or tomorrow-you is going to be cooked and I will not be taking questions.",
    ],
  },
  "wet-towels": {
    "full-send": [
      "who left wet towels on the couch? the couch is not a drying rack, bestie. come collect your swamp.",
      "the couch is soaked and it's giving crime scene. whoever owns these towels, come get your life.",
      "wet towels on the couch is crazy work. claim them, hang them, restore the furniture.",
    ],
    landit: [
      "There are wet towels on the couch. Can whoever left them hang them up, please?",
      "Wet towels ended up on the couch. Please put them where they belong.",
      "The couch has wet towels on it. Let's get those hung up.",
    ],
    "lowkey": [
      "The couch is not a drying rack, friends. Wet towels, please relocate.",
      "Tiny mystery: wet towels on the couch. Mind hanging those up?",
      "Couch is feeling a little damp. Towels belong on a hook, not the cushions.",
    ],
    broiler: [
      "who left wet towels on the couch like this is a spa for furniture. the cushions are filing a complaint. come get your swamp cloths and hang them up before the couch unions.",
      "the couch is not a drying rack, a crime scene, or your personality. wet towels, now. I am not living in a mildew side quest.",
      "be so for real, those towels are marinating the sofa. whoever did this, collect your evidence and hang them up. the couch deserves better.",
    ],
  },
  dinner: {
    "full-send": [
      "dinner's ready. come downstairs before the food gets cold and I start eating your portion out of spite.",
      "food's up. downstairs, please. the plate is not delivering itself.",
      "dinner. downstairs. now-ish. I'm not sending a search party.",
    ],
    landit: [
      "Dinner's ready — come downstairs when you can.",
      "Food's on the table. Come eat.",
      "Dinner is ready. Please come down.",
    ],
    "lowkey": [
      "Dinner's ready whenever you can wander downstairs.",
      "Food's up. Come grab a plate before it gets lonely.",
      "Tiny dinner bell: come downstairs, it's ready.",
    ],
    broiler: [
      "dinner is ready and I am not DoorDashing it up the stairs. come downstairs before your plate gets adopted by someone with better timing.",
      "the food is hot, the stairs still work, and I am not your personal elevator. come down and eat.",
      "no because dinner has been ready and you are still upstairs like the plate owes you rent. downstairs. now. eat.",
    ],
  },
  homework: {
    "full-send": [
      "homework first, then game. lock in, finish the work, then you can disappear into the lobby.",
      "the game will still be mid after homework. finish the work first.",
      "quick order of operations: homework, then gaming. we can do this the easy way.",
    ],
    landit: [
      "Please finish your homework before you start gaming.",
      "Homework first, then you can play.",
      "Get the homework done, then the game is fine.",
    ],
    "lowkey": [
      "Homework first, then the game hits different. Deal?",
      "Tiny order swap: finish the work, then play.",
      "Game can wait one homework session. Then you're free.",
    ],
    broiler: [
      "the game is not going to write your essay and neither is vibes. homework first, then you can go get cooked in ranked. lock in.",
      "be so for real, XP is not a GPA. finish the homework, then the lobby can have you back.",
      "you are not speedrunning chores and skipping the actual assignment. homework first. then game. this is not a debate, it's a loading screen.",
    ],
  },
  dishes: {
    "full-send": [
      "those dishes are not going to wash themselves. knock them out, please.",
      "sink's looking crowded. do the dishes and restore peace.",
      "dishes. sink. now-ish. the sponge is ready when you are.",
    ],
    landit: [
      "Can you do the dishes, please?",
      "The dishes need doing. Thanks for taking care of them.",
      "Please wash the dishes when you have a minute.",
    ],
    "lowkey": [
      "Sink's looking a little full. Mind knocking out the dishes?",
      "The dishes are giving a small sigh. Want to clear them?",
      "Tiny kitchen reset: dishes, then you're free.",
    ],
    broiler: [
      "the sink is not a museum and those dishes are not aging into wine. wash them. I am not running a science experiment in ceramic.",
      "no because the sponge is right there and the pile is getting confident. do the dishes before they start paying rent.",
      "your plate did not volunteer to fossilize in the sink. dishes. now. lock in with the soap.",
    ],
  },
  trash: {
    "full-send": [
      "trash is full. take it out before it starts making decisions.",
      "bag's ready. trash run, please. future-you will be grateful.",
      "the bin is overflowing. take it out and we can all breathe again.",
    ],
    landit: [
      "Can you take the trash out, please?",
      "The trash is full. Please take it out.",
      "Trash needs to go out. Thanks.",
    ],
    "lowkey": [
      "Trash bag's looking ambitious. Mind taking it out?",
      "Tiny errand: trash out, then you're done.",
      "The bin is full. A quick trash run would be elite.",
    ],
    broiler: [
      "the trash is one banana peel away from becoming a roommate. take it out. I am not negotiating with a bag.",
      "be so for real, that bin is overflowing like it pays bills. take the trash out before it starts a podcast.",
      "the garbage is not a personality and it is not staying. take it out. lock in for thirty seconds.",
    ],
  },
  volume: {
    "full-send": [
      "volume down, please. the whole house does not need the concert.",
      "love the song, hate the earthquake. turn it down a notch.",
      "music's loud enough to file a noise complaint. bring it down.",
    ],
    landit: [
      "Can you turn the volume down, please?",
      "The music is a bit loud. Please lower it.",
      "Please turn it down so the rest of the house can think.",
    ],
    "lowkey": [
      "Love the playlist. Mind dropping the volume a little?",
      "Tiny ask: volume down a notch so the walls can rest.",
      "The bass is visiting every room. Could you ease it down?",
    ],
    broiler: [
      "I can hear your playlist in my bones and I did not buy tickets. volume down. this is a house, not a festival.",
      "no because the neighbors just learned every lyric and they did not ask. turn it down. lock in on indoor volume.",
      "your speaker is doing the most and my patience is doing the least. volume down. the song will survive.",
    ],
  },
  laundry: {
    "full-send": [
      "laundry's waiting. move it along so it doesn't become a floor exhibit.",
      "clothes need a cycle, not a chair. handle the laundry, please.",
      "washer's free. laundry time. let's not let the pile unionize.",
    ],
    landit: [
      "Can you take care of your laundry, please?",
      "Your laundry needs doing. Thanks for handling it.",
      "Please move your laundry along.",
    ],
    "lowkey": [
      "Laundry's looking ready for a cycle. Mind starting it?",
      "Tiny clothing rescue: laundry, then you're free.",
      "The chair is not a closet. Want to move that laundry along?",
    ],
    broiler: [
      "your laundry is not a sculpture and the chair is not a dresser. wash it. I am not living with a cotton landslide.",
      "be so for real, those clothes have been 'about to be washed' since last season. laundry. now. lock in.",
      "the hamper filed a missing persons report. do the laundry before the pile starts charging admission.",
    ],
  },
  curfew: {
    "full-send": [
      "be home on time. text if anything shifts. that's the whole deal.",
      "curfew still exists. be home when you said, and ping me if you're running late.",
      "have fun, then come home on time. communication if plans change.",
    ],
    landit: [
      "Please be home on time, and text me if plans change.",
      "Have a good time. Be home by curfew, and let me know if you're late.",
      "Be home on time. A quick text if anything changes is enough.",
    ],
    "lowkey": [
      "Have fun. Home on time, and a text if anything shifts?",
      "Tiny reminder: curfew still counts. Ping me if you're late.",
      "Enjoy it. Just be home when you said, okay?",
    ],
    broiler: [
      "curfew is not a suggestion and 'omw' is not a time. be home when you said, or text me like a person with a phone.",
      "go have fun, then come home on time. if you're late with no text, tomorrow's plans are cooked. lock in.",
      "the clock is not delulu and neither am I. home on time. communication if it slips. that's the whole plot.",
    ],
  },
  shower: {
    "full-send": [
      "shower time. the day is over and so is the 'I'll do it later' arc.",
      "go shower. you'll feel like a person again, I promise.",
      "quick reset: shower, then you can melt into the evening.",
    ],
    landit: [
      "Please take a shower.",
      "Time for a shower when you can.",
      "Go ahead and shower, then you're free.",
    ],
    "lowkey": [
      "Shower would be a nice reset. Want to hop in?",
      "Tiny hygiene nudge: shower, then the night is yours.",
      "The day is done. A shower would close it out nicely.",
    ],
    broiler: [
      "the 'I'll shower later' arc has been renewed for too many seasons. go shower. this is a wellness intervention with soap.",
      "be so for real, the towel is waiting and so is basic civilization. shower. lock in. you'll survive the water.",
      "I am not asking for a spa day. I am asking for a shower. go. the bathroom is not a rumor.",
    ],
  },
  game: {
    "full-send": [
      "pause the game. I need you for a minute, then you can jump back in.",
      "game can wait one beat. pause it and come here.",
      "hit pause. real life is pinging you.",
    ],
    landit: [
      "Can you pause the game for a minute?",
      "Please pause and come here for a second.",
      "Pause the game, I need you for a moment.",
    ],
    "lowkey": [
      "Pause when you hit a safe spot? I need you for a minute.",
      "Tiny interrupt: pause the game, then you can jump back in.",
      "The match can wait one minute. Pause and come here?",
    ],
    broiler: [
      "the lobby will survive without you for sixty seconds. pause the game. I am not competing with a headset for custody of your attention.",
      "no because I have said your name in three languages and the game is still winning. pause. come here. then you can go get cooked again.",
      "hit pause before I start speaking in patch notes. I need you for a minute. the ranked match is not your legal guardian.",
    ],
  },
};

const GENERIC: ModeLines = {
  "full-send": [
    "yo, {ask}. that's the ask. no TED talk, just the thing.",
    "full send: {ask}. lock in and we're good.",
    "{ask}. saying it in a font you'll actually open.",
  ],
  landit: [
    "Hey — {ask}. Thanks.",
    "{ask}. Appreciate it.",
    "Quick ask: {ask}.",
  ],
  "lowkey": [
    "Tiny nudge: {ask}.",
    "Whenever you can: {ask}.",
    "Small request, no drama: {ask}.",
  ],
  broiler: [
    "be so for real: {ask}. I am not sending a second TED talk. lock in.",
    "no because why is this still a conversation. {ask}. the bit is over.",
    "{ask}. that's the plot. do the thing before I start narrating it like a nature documentary.",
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
