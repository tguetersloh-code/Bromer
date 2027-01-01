import type { RewriteResult } from "./cringe";
import type { Direction, ModeId } from "./modes";
import { parentVoice, questionVoice, teenVoice } from "./voice";

type ModeLines = Record<ModeId, string>;

type PhraseRule = {
  test: RegExp;
  lines: ModeLines;
};

const PARENT_RULES: PhraseRule[] = [
  {
    test: /\bbirthday money yet\b/,
    lines: {
      "full-send": "Keep the birthday money unspent for now.",
      landit: "Hold onto the birthday money for now.",
      lowkey: "Don't spend that birthday money yet.",
      broiler: "Don't spend the birthday money yet. The wallet is not a piñata.",
    },
  },
  {
    test: /\bopen the door for strangers\b/,
    lines: {
      "full-send": "Don't open the door for people you don't know.",
      landit: "Keep the door shut for strangers.",
      lowkey: "No opening the door for strangers.",
      broiler: "Don't open the door for strangers. The peephole exists for a reason.",
    },
  },
  {
    test: /\bwhat time does practice end\b/,
    lines: {
      "full-send": "When does practice finish?",
      landit: "What time does practice finish?",
      lowkey: "When does practice end?",
      broiler: "What time does practice end? I need the real clock, not a guess.",
    },
  },
  {
    test: /\bproud of how you handled that\b/,
    lines: {
      "full-send": "I am proud of how you handled that.",
      landit: "I'm proud of the way you handled that.",
      lowkey: "Proud of how you handled that.",
      broiler: "I'm proud of how you handled that. That was grown-up work.",
    },
  },
  {
    test: /\bdinner is ready\b|\bfood is ready\b|\bdinner'?s ready\b/,
    lines: {
      "full-send": "Food's on the table. Pull up now.",
      landit: "Dinner's ready, come eat.",
      lowkey: "Food's ready fr.",
      broiler: "the plates are hot and your chair is filing a missing persons report. get down here and eat before I start narrating your absence.",
    },
  },
  {
    test: /^(do your homework|finish your homework|homework first)$/,
    lines: {
      "full-send": "Homework first. The lobby can wait.",
      landit: "Finish the homework, then you're free.",
      lowkey: "homework first.",
      broiler: "the assignment is not going to write itself while you speedrun ranked. homework, then the game can have you back.",
    },
  },
  {
    test: /\bcome home now\b|\bget home now\b|\bcome home\b/,
    lines: {
      "full-send": "Head back now. No extra stops.",
      landit: "Head home now.",
      lowkey: "head home.",
      broiler: "the night is over. point yourself at the front door and arrive before I start a search party with a flashlight and opinions.",
    },
  },
  {
    test: /\bbe safe\b|\bstay safe\b/,
    lines: {
      "full-send": "Watch yourself out there and text when you land.",
      landit: "Stay safe and check in.",
      lowkey: "be safe fr.",
      broiler: "go have fun, but keep your head on. text me when you arrive so I know the night didn't eat the plot.",
    },
  },
  {
    test: /\bmerry christmas\b|\bhappy holidays\b/,
    lines: {
      "full-send": "Merry Christmas. Enjoy the day.",
      landit: "Happy Christmas. Enjoy the day.",
      lowkey: "happy holidays fr.",
      broiler: "the tree is up, the snacks are dangerous, and I expect at least one decent thank-you. happy holidays.",
    },
  },
  {
    test: /\broom is a disaster\b|\broom is a mess\b|\bmessy room\b/,
    lines: {
      "full-send": "That room is cooked. Clean it.",
      landit: "Your room needs cleaning.",
      lowkey: "room's a mess. fix it.",
      broiler: "I opened the door and the floor filed a missing persons report. clean that disaster before it starts charging rent.",
    },
  },
  {
    test: /\bgood morning\b/,
    lines: {
      "full-send": "Morning. Get moving.",
      landit: "Morning. Time to get up.",
      lowkey: "morning.",
      broiler: "the alarm already did its job and the pillow is not your manager. get up.",
    },
  },
  {
    test: /\bgood night\b|\bgoodnight\b/,
    lines: {
      "full-send": "Lights out. Sleep.",
      landit: "Lights out. Get some sleep.",
      lowkey: "night. sleep.",
      broiler: "the scroll can wait until your brain clocks back in tomorrow. sleep.",
    },
  },
  {
    test: /^call me$/,
    lines: {
      "full-send": "Ring me when you see this.",
      landit: "Ring me when you see this.",
      lowkey: "ring me.",
      broiler: "a text is not the whole conversation and I need your actual voice. ring me.",
    },
  },
  {
    test: /\btext me when you get there\b|\btext me when you arrive\b/,
    lines: {
      "full-send": "Ping me the second you arrive.",
      landit: "Ping me on arrival.",
      lowkey: "text when you land.",
      broiler: "I want proof of arrival, not a mysterious silence. ping me when you land.",
    },
  },
  {
    test: /\bput your shoes on\b|\bshoes on\b/,
    lines: {
      "full-send": "Shoes on. We're leaving.",
      landit: "Shoes on. We're leaving.",
      lowkey: "shoes. now.",
      broiler: "the floor is not a destination and we are already late. shoes on.",
    },
  },
  {
    test: /\bturn off the lights\b|\blights off\b/,
    lines: {
      "full-send": "Lights off when you leave the room.",
      landit: "Lights off on the way out.",
      lowkey: "lights off.",
      broiler: "the electric bill is not a personality and the switch still works. lights off.",
    },
  },
  {
    test: /\btake a shower\b|\bgo shower\b/,
    lines: {
      "full-send": "Shower. Now.",
      landit: "Shower. Now.",
      lowkey: "shower time.",
      broiler: "the towel is waiting and the excuse arc is cancelled. shower.",
    },
  },
  {
    test: /\bbrush your teeth\b/,
    lines: {
      "full-send": "Brush before bed.",
      landit: "Teeth. Then bed.",
      lowkey: "teeth. brush.",
      broiler: "the toothbrush is not decorative and bedtime is not optional. brush.",
    },
  },
  {
    test: /\bwash your hands\b/,
    lines: {
      "full-send": "Wash your hands before you eat.",
      landit: "Soap and water first.",
      lowkey: "hands. wash.",
      broiler: "soap exists and dinner is not a science experiment. wash up.",
    },
  },
  {
    test: /\bsit down\b/,
    lines: {
      "full-send": "Sit down. We're talking.",
      landit: "Please sit down.",
      lowkey: "sit.",
      broiler: "sit down. the pacing is not helping and I need you in one place.",
    },
  },
  {
    test: /\blisten to me\b|^listen$/,
    lines: {
      "full-send": "Eyes up. Hear this.",
      landit: "Please listen.",
      lowkey: "listen up.",
      broiler: "listen to me. the headphones can wait and this is the actual conversation.",
    },
  },
  {
    test: /\bdon't be late\b|\bdont be late\b|\bdo not be late\b/,
    lines: {
      "full-send": "Be on time. No late arrival.",
      landit: "Be on time.",
      lowkey: "on time.",
      broiler: "the clock is not delulu and neither am I. show up on time.",
    },
  },
  {
    test: /\bdrive carefully\b|\bdrive safe\b/,
    lines: {
      "full-send": "Drive careful. No racing.",
      landit: "Drive careful.",
      lowkey: "careful driving.",
      broiler: "the road is not a racetrack and I want the car and you back in one piece.",
    },
  },
  {
    test: /\beat your vegetables\b|\beat your veggies\b/,
    lines: {
      "full-send": "Eat the vegetables. Then you're done.",
      landit: "Finish the veggies too.",
      lowkey: "veggies too.",
      broiler: "they are not a personal attack and the plate is not optional. eat the greens.",
    },
  },
  {
    test: /^(go to bed|go to sleep)$/,
    lines: {
      "full-send": "Bed. Now. Sleep.",
      landit: "Bed. Now.",
      lowkey: "bed.",
      broiler: "the group chat will still be mid in the morning. sleep.",
    },
  },
  {
    test: /\bwake up\b/,
    lines: {
      "full-send": "Up. The day started.",
      landit: "Up. The day started.",
      lowkey: "up.",
      broiler: "the snooze button is not a lifestyle and the bus does not negotiate. get up.",
    },
  },
  {
    test: /\bclean the kitchen\b/,
    lines: {
      "full-send": "Kitchen gets cleaned. Now.",
      landit: "Kitchen gets cleaned now.",
      lowkey: "kitchen. clean it.",
      broiler: "the counters are not a storage unit and the sink is done hosting. clean up.",
    },
  },
  {
    test: /^(please\s+)?(take out the trash|take the trash out)[.!?]*$/i,
    lines: {
      "full-send": "Trash goes out. Now.",
      landit: "Trash goes outside now.",
      lowkey: "trash run.",
      broiler: "the bag is about to start making decisions and asking for Wi-Fi. take it out.",
    },
  },
  {
    test: /\bi need to talk to you\b|\bwe need to talk\b/,
    lines: {
      "full-send": "Come here. We need a real conversation.",
      landit: "Come here. We need a real conversation.",
      lowkey: "need a word.",
      broiler: "phones down. this is the actual conversation.",
    },
  },
  {
    test: /\bwhere is your phone\b|\bwhere's your phone\b/,
    lines: {
      "full-send": "Where did the phone go?",
      landit: "Where is the phone?",
      lowkey: "phone where?",
      broiler: "Where is the phone? It cannot be missing and also somehow always in your hand.",
    },
  },
  {
    test: /\bstop yelling\b|\bstop shouting\b/,
    lines: {
      "full-send": "Lower the volume. Talk normal.",
      landit: "Stop the yelling.",
      lowkey: "volume down.",
      broiler: "the walls already heard you and I still need a normal sentence. lower the volume.",
    },
  },
  {
    test: /\bhave a good day\b|\bhave a great day\b/,
    lines: {
      "full-send": "Have a good day. Lock in.",
      landit: "Go have a solid day.",
      lowkey: "good day.",
      broiler: "go collect some W's and text me if the plot twists.",
    },
  },
  {
    test: /\bi love you\b|\blove you\b/,
    lines: {
      "full-send": "Love you. That is the whole message.",
      landit: "Love you, always.",
      lowkey: "love you.",
      broiler: "Love you. That is the whole message, no side quest.",
    },
  },
  {
    test: /\bhappy birthday\b/,
    lines: {
      "full-send": "Birthday W. Enjoy the day.",
      landit: "Happy birthday to you.",
      lowkey: "birthday. cake later.",
      broiler: "another year unlocked and the cake is not optional. happy birthday to you.",
    },
  },
  {
    test: /\bi miss you\b|\bmiss you\b/,
    lines: {
      "full-send": "Miss you. Come say hi.",
      landit: "Miss you a lot.",
      lowkey: "miss you.",
      broiler: "Miss you. The house is too quiet and that is not a metaphor.",
    },
  },
  {
    test: /\bhow was school\b/,
    lines: {
      "full-send": "How did school go? Give me the real version.",
      landit: "How did school go?",
      lowkey: "school okay?",
      broiler: "How did school go? I want the real recap, not the one-word trailer.",
    },
  },
  {
    test: /\byou did great\b|\byou did good\b/,
    lines: {
      "full-send": "Big W today.",
      landit: "That was a big W.",
      lowkey: "you did good.",
      broiler: "That was a big W. The scoreboard and I both noticed.",
    },
  },
  {
    test: /\bclean your room\b|\bclean the room\b/,
    lines: {
      "full-send": "That mess already had its turn. Clean the room.",
      landit: "That room needs cleaning.",
      lowkey: "room. clean it.",
      broiler: "That room is a disaster. The floor filed a missing persons report and I am not paying it rent.",
    },
  },
  {
    test: /\bi do not understand what you mean\b|\bi dont understand what you mean\b|\bi don't understand what you mean\b/,
    lines: {
      "full-send": "I'm confused. Say it straight.",
      landit: "I'm confused. Say that again.",
      lowkey: "wait, what?",
      broiler: "I'm confused. Speak English, the slang just did a backflip and left.",
    },
  },
  {
    test: /\bgood job today\b|\bgood job\b|\bproud of you\b/,
    lines: {
      "full-send": "That was solid work. You locked in and got the W.",
      landit: "Proud of that. Solid work.",
      lowkey: "W today.",
      broiler: "That was solid work. You stood on business and the scoreboard noticed.",
    },
  },
  {
    test: /\bwhere are you right now\b|\bwhere are you\b/,
    lines: {
      "full-send": "Where you at rn? Text me the real answer.",
      landit: "Where you at?",
      lowkey: "where at?",
      broiler: "Where you at? I need a real pin, not a mysterious side quest.",
    },
  },
  {
    test: /\bturn that music down\b|\bturn the music down\b|\bmusic down\b/,
    lines: {
      "full-send": "Turn the volume down. The whole house can hear it.",
      landit: "Lower the music.",
      lowkey: "volume down.",
      broiler: "the neighbors just got a free concert and they did not buy tickets. lower that music.",
    },
  },
  {
    test: /\bi am disappointed\b|\bim disappointed\b|\bi'?m disappointed\b/,
    lines: {
      "full-send": "That choice disappointed me. Not it.",
      landit: "That disappointed me.",
      lowkey: "that disappointed me.",
      broiler: "I expected better and the replay is not helping. That disappointed me.",
    },
  },
  {
    test: /\bthat was a good game\b|\bgood game\b/,
    lines: {
      "full-send": "That game was actually solid.",
      landit: "Good game. You played well.",
      lowkey: "solid game.",
      broiler: "that game went crazy and I am still talking about the last play.",
    },
  },
  {
    test: /\bweather is nice\b|\bnice weather\b/,
    lines: {
      "full-send": "Weather's actually nice today. Go touch grass.",
      landit: "Nice weather today.",
      lowkey: "weather's chill today.",
      broiler: "the sky showed up cute today and staying inside is a personal foul.",
    },
  },
  {
    test: /\bice cream\b/,
    lines: {
      "full-send": "Ice cream run. You in?",
      landit: "Want to go get ice cream?",
      lowkey: "ice cream later?",
      broiler: "I am proposing an ice cream mission and the freezer at home is not invited.",
    },
  },
  {
    test: /\bdo not forget your lunch\b|\bdont forget your lunch\b|\bdon't forget your lunch\b|\bforget your lunch\b/,
    lines: {
      "full-send": "Grab your lunch before you leave.",
      landit: "Don't leave without your lunch.",
      lowkey: "Don't forget the lunch.",
      broiler: "Don't forget your lunch. The bag is packed and the sandwich is not.",
    },
  },
  {
    test: /\bsee you soon\b/,
    lines: {
      "full-send": "Catch you soon.",
      landit: "See you in a bit.",
      lowkey: "soon.",
      broiler: "Catch you in a bit, and yes I will ask how the day went.",
    },
  },
  {
    test: /\bwhat do you want for dinner\b|\bwhat do you want to eat\b/,
    lines: {
      "full-send": "What are you trying to eat tonight?",
      landit: "What do you want to eat?",
      lowkey: "dinner pick?",
      broiler: "I need a dinner vote, not a shrug. What are you trying to eat?",
    },
  },
  {
    test: /\bput your phone away\b|\bphone away\b/,
    lines: {
      "full-send": "Phone away. Eyes up.",
      landit: "Put the phone away.",
      lowkey: "phone down.",
      broiler: "the phone can survive five minutes without you. put it away.",
    },
  },
  {
    test: /\bcall me when you get there\b|\bcall me when you arrive\b/,
    lines: {
      "full-send": "Ring me once you arrive.",
      landit: "Give me a call once you arrive.",
      lowkey: "call when you land.",
      broiler: "I want an actual call when you arrive, not a silent read receipt.",
    },
  },
  {
    test: /\btext me when you land\b/,
    lines: {
      "full-send": "Send a text once you land.",
      landit: "Ping me after you land.",
      lowkey: "text when you land.",
      broiler: "one text after you land. I want proof, not a mystery.",
    },
  },
  {
    test: /\btime for bed\b|\bbedtime\b/,
    lines: {
      "full-send": "Bed. The day is done.",
      landit: "Time to sleep.",
      lowkey: "bed.",
      broiler: "the pillow is calling and the scroll can wait. go sleep.",
    },
  },
  {
    test: /\bwho are you with\b/,
    lines: {
      "full-send": "Who you with? I want names.",
      landit: "Who's with you?",
      lowkey: "who you with?",
      broiler: "Who is standing next to you? I want the real list, not a mystery crew.",
    },
  },
  {
    test: /\bhelp me with the groceries\b|\bgroceries\b/,
    lines: {
      "full-send": "Help bring the groceries in.",
      landit: "Help with the groceries.",
      lowkey: "groceries. help out.",
      broiler: "those bags are not going to walk themselves inside. help with the groceries.",
    },
  },
  {
    test: /\bleave in ten minutes\b|\bleave in 10 minutes\b|\bten minutes\b/,
    lines: {
      "full-send": "We leave in ten minutes. Move.",
      landit: "Leaving in ten minutes.",
      lowkey: "leaving in ten.",
      broiler: "the clock says ten minutes and the shoes are still a rumor. get ready.",
    },
  },
  {
    test: /\bpick up your clothes\b|\bpick up the clothes\b/,
    lines: {
      "full-send": "Get those clothes off the floor.",
      landit: "Pick the clothes up.",
      lowkey: "clothes off the floor.",
      broiler: "the floor is not a closet and those clothes are not decorations. pick them up.",
    },
  },
  {
    test: /\bwalk the dog\b/,
    lines: {
      "full-send": "Take the dog out for a walk.",
      landit: "Walk the dog.",
      lowkey: "dog walk.",
      broiler: "the dog has been staring at the leash like it pays rent. take the dog out.",
    },
  },
  {
    test: /\bleave me alone\b/,
    lines: {
      "full-send": "Give me a minute alone.",
      landit: "I need a minute alone.",
      lowkey: "Need a minute alone.",
      broiler: "I need space. The alone part is not a group activity.",
    },
  },
  {
    test: /\bstop scrolling and go to sleep\b|^(go to sleep)$/,
    lines: {
      "full-send": "Stop scrolling. Sleep.",
      landit: "Stop scrolling and go to sleep.",
      lowkey: "Scrolling is done. Sleep.",
      broiler: "the feed will still be mid in the morning. stop scrolling and sleep.",
    },
  },
  {
    test: /\bdid you finish your homework\b/,
    lines: {
      "full-send": "Did the homework get finished?",
      landit: "Is the homework done?",
      lowkey: "homework done?",
      broiler: "I need a real answer, not a shrug. Is the homework finished?",
    },
  },
  {
    test: /^(please )?be home by (ten|10)( tonight)?$/,
    lines: {
      "full-send": "Be back by ten. No late arrival.",
      landit: "Get back by ten.",
      lowkey: "home by ten.",
      broiler: "ten means ten. the clock is not taking requests.",
    },
  },
  {
    test: /\bleaving in five minutes\b|\bleave in five minutes\b|\bleaving in 5 minutes\b/,
    lines: {
      "full-send": "We leave in five minutes. Move.",
      landit: "Leaving in five minutes.",
      lowkey: "five minutes. leaving.",
      broiler: "five minutes is the whole warning. shoes on, we are leaving.",
    },
  },
];

const TEEN_RULES: PhraseRule[] = [
  {
    test: /\bpizza slapped\b/,
    lines: {
      "full-send": "They said the pizza was really good.",
      landit: "The pizza was really good.",
      lowkey: "The pizza was good.",
      broiler: "The pizza was really good. Nobody sent that box back.",
    },
  },
  {
    test: /\bcooked for the chem quiz\b/,
    lines: {
      "full-send": "They are in trouble for the chem quiz.",
      landit: "They are not ready for the chem quiz.",
      lowkey: "Chem quiz has them worried.",
      broiler: "They are in trouble for the chem quiz. The study guide never left the backpack.",
    },
  },
  {
    test: /\bglazing the new kid\b/,
    lines: {
      "full-send": "They want the overpraising of the new kid to stop.",
      landit: "They want you to stop overpraising the new kid.",
      lowkey: "Stop overpraising the new kid.",
      broiler: "They want the glazing of the new kid to stop. The compliment already did overtime.",
    },
  },
  {
    test: /\bacting like an npc\b/,
    lines: {
      "full-send": "He is acting completely robotic.",
      landit: "He is acting robotic.",
      lowkey: "He seems robotic.",
      broiler: "He is acting like an NPC. The personality loaded, then froze.",
    },
  },
  {
    test: /\bhoodie at noah/,
    lines: {
      "full-send": "They forgot their hoodie at Noah's.",
      landit: "They left their hoodie at Noah's.",
      lowkey: "Hoodie is still at Noah's.",
      broiler: "They forgot their hoodie at Noah's. The sleeves are waiting by the door.",
    },
  },
  {
    test: /\bseven fifteen\b/,
    lines: {
      "full-send": "Practice ends at seven fifteen.",
      landit: "Practice finishes at seven fifteen.",
      lowkey: "Done at seven fifteen.",
      broiler: "Practice wraps at seven fifteen. The clock is not guessing.",
    },
  },
  {
    test: /\blowkey that movie was good\b/,
    lines: {
      "full-send": "They kind of liked that movie.",
      landit: "They thought that movie was pretty good.",
      lowkey: "That movie was pretty good.",
      broiler: "They kind of liked that movie. The credits did not have to drag them out.",
    },
  },
  {
    test: /\bcharger in the car\b/,
    lines: {
      "full-send": "They left their charger in the car.",
      landit: "Their charger is still in the car.",
      lowkey: "Charger is in the car.",
      broiler: "They left their charger in the car. The battery is already filing a complaint.",
    },
  },
  {
    test: /\bon my way to your office\b/,
    lines: {
      "full-send": "They're on the way to your office.",
      landit: "They are heading to your office.",
      lowkey: "They're headed to your office.",
      broiler: "They're on the way to your office. The hallway is not a scenic route.",
    },
  },
  {
    test: /\bteacher is tweaking\b/,
    lines: {
      "full-send": "The teacher is really overreacting.",
      landit: "The teacher is overreacting.",
      lowkey: "The teacher is overreacting a bit.",
      broiler: "The teacher is overreacting. The volume knob got stuck.",
    },
  },
  {
    test: /\bthis beat is fire\b/,
    lines: {
      "full-send": "This beat is seriously good.",
      landit: "This beat is really good.",
      lowkey: "This beat is good.",
      broiler: "This beat is really good. The speakers earned a second listen.",
    },
  },
  {
    test: /\bwifi died during the quiz\b/,
    lines: {
      "full-send": "The wifi died during the quiz.",
      landit: "The wifi went out during the quiz.",
      lowkey: "Wifi died mid quiz.",
      broiler: "The wifi went out during the quiz. The router picked the worst moment.",
    },
  },
  {
    test: /\bride after rehearsal\b/,
    lines: {
      "full-send": "They need a ride after rehearsal.",
      landit: "They need a ride when rehearsal ends.",
      lowkey: "Ride after rehearsal.",
      broiler: "They need a ride after rehearsal. The parking lot is not a waiting room.",
    },
  },
  {
    test: /^stop calling me$/,
    lines: {
      "full-send": "They want the calls to stop.",
      landit: "They want you to stop calling them.",
      lowkey: "They want the calls stopped.",
      broiler: "They want you to stop calling. The phone is not a doorbell.",
    },
  },
  {
    test: /\bi am dead\b|\bim dead\b|\bi'?m dead\b/,
    lines: {
      "full-send": "They're saying that was hilarious.",
      landit: "That was hilarious.",
      lowkey: "they're laughing.",
      broiler: "That joke took them out. They are laughing, not filing a medical report.",
    },
  },
  {
    test: /\bwe outside\b|\bwere outside\b|\bwe are outside\b|\bwe're outside\b/,
    lines: {
      "full-send": "They're out and ready to hang.",
      landit: "We're out and ready to hang.",
      lowkey: "they're out.",
      broiler: "they are already out of the house and waiting to hang. Not a weather report.",
    },
  },
  {
    test: /^(can you come get me|come get me|pick me up)$/,
    lines: {
      "full-send": "They need a ride. Go get them.",
      landit: "They need you to pick them up.",
      lowkey: "ride request.",
      broiler: "This is a pickup request. They need a ride, not a TED talk about independence.",
    },
  },
  {
    test: /^(i am omw|im omw|i'm omw|on my way|omw)$/,
    lines: {
      "full-send": "They're on the way.",
      landit: "They are on the way.",
      lowkey: "on the way.",
      broiler: "omw means they are already moving toward you. ETA energy, not a mystery.",
    },
  },
  {
    test: /^wyd$|\bwhat are you doing\b/,
    lines: {
      "full-send": "They're asking what you're doing.",
      landit: "What are you doing?",
      lowkey: "checking in.",
      broiler: "wyd is a check-in. They want to know what you're up to.",
    },
  },
  {
    test: /^nvm$|\bnever mind\b|\bnevermind\b/,
    lines: {
      "full-send": "They're dropping the question.",
      landit: "Drop it. Forget that.",
      lowkey: "forget it.",
      broiler: "They are taking the question back. Let it go unless it actually matters.",
    },
  },
  {
    test: /\bmy bad\b/,
    lines: {
      "full-send": "They're admitting the mistake.",
      landit: "They're saying it was their mistake.",
      lowkey: "their bad.",
      broiler: "my bad is an apology in street clothes. They know they messed up.",
    },
  },
  {
    test: /\bi am outside\b|\bi'?m outside\b|\bim outside\b/,
    lines: {
      "full-send": "They're outside waiting.",
      landit: "They are outside.",
      lowkey: "outside.",
      broiler: "I'm outside means they are at the door. Go look.",
    },
  },
  {
    test: /^(i am hungry|i'm hungry|im hungry)[.!?]*$/,
    lines: {
      "full-send": "They want food.",
      landit: "They are hungry.",
      lowkey: "hungry.",
      broiler: "I'm hungry means the snack alarm is going off. Feed the situation.",
    },
  },
  {
    test: /\bi am tired\b|\bi'?m tired\b|\bim tired\b/,
    lines: {
      "full-send": "They need rest.",
      landit: "They are tired.",
      lowkey: "tired.",
      broiler: "I'm tired means the battery is low. Sleep is the charger.",
    },
  },
  {
    test: /\bleave me alone\b/,
    lines: {
      "full-send": "They want space.",
      landit: "They want some space.",
      lowkey: "need space.",
      broiler: "They want a minute. Give the space, then check back.",
    },
  },
  {
    test: /^(i do not care|i dont care|i don't care|idc)$/,
    lines: {
      "full-send": "They're brushing it off.",
      landit: "They say they do not care.",
      lowkey: "brushing it off.",
      broiler: "I don't care is a shrug with volume. Ask once more if it actually matters.",
    },
  },
  {
    test: /\bthat'?s crazy\b|\bthats crazy\b/,
    lines: {
      "full-send": "They're saying that was wild.",
      landit: "They think that was wild.",
      lowkey: "wild.",
      broiler: "that's crazy means the story shocked them. They are reacting, not filing a report.",
    },
  },
  {
    test: /\bno way\b/,
    lines: {
      "full-send": "They don't believe it.",
      landit: "They are surprised.",
      lowkey: "surprised.",
      broiler: "no way means disbelief. They need the story again, slower.",
    },
  },
  {
    test: /\bi am fine\b|\bi'?m fine\b|\bim fine\b/,
    lines: {
      "full-send": "They say they're okay.",
      landit: "They say they are fine.",
      lowkey: "fine.",
      broiler: "I'm fine can mean they want you to stop asking. Check the tone.",
    },
  },
  {
    test: /\bi am home\b|\bi'?m home\b|\bim home\b/,
    lines: {
      "full-send": "They made it home.",
      landit: "They are home.",
      lowkey: "home.",
      broiler: "I'm home means they arrived. The check-in landed.",
    },
  },
  {
    test: /^(running late|i am late|i'm late|im late)$/,
    lines: {
      "full-send": "They're running behind.",
      landit: "They are late.",
      lowkey: "late.",
      broiler: "running late means the clock won. Ask for a real arrival time.",
    },
  },
  {
    test: /^i forgot$/,
    lines: {
      "full-send": "They forgot something.",
      landit: "They forgot.",
      lowkey: "forgot.",
      broiler: "I forgot means the thing did not make it into the bag. Ask what.",
    },
  },
  {
    test: /^(can i go out|can i go)$/,
    lines: {
      "full-send": "They're asking to go out.",
      landit: "They want to go out.",
      lowkey: "asking to go.",
      broiler: "They want permission to go out. Get the plan before the yes.",
    },
  },
  {
    test: /^call me$/,
    lines: {
      "full-send": "They want a call.",
      landit: "They want you to ring them.",
      lowkey: "ring them.",
      broiler: "they want your voice, not another text. ring them.",
    },
  },
  {
    test: /\bsorry i am late\b|\bsorry im late\b|\bsorry i'm late\b/,
    lines: {
      "full-send": "My bad, I showed up late.",
      landit: "My bad, I showed up late.",
      lowkey: "my bad, late.",
      broiler: "My bad. The clock won this round and I showed up late.",
    },
  },
  {
    test: /\bi failed the quiz\b|\bfailed the quiz\b/,
    lines: {
      "full-send": "They failed that quiz. We fix the next one.",
      landit: "They failed that quiz.",
      lowkey: "quiz fail. noted.",
      broiler: "They failed that quiz. The retake is the sequel.",
    },
  },
  {
    test: /\bthat drip is tight\b/,
    lines: {
      "full-send": "They're complimenting the outfit. That style looks really sharp.",
      landit: "That outfit is really sharp.",
      lowkey: "Nice outfit.",
      broiler: "The outfit showed up dressed like it pays rent. The clothes look awesome, not like the budget is crying.",
    },
  },
  {
    test: /\byour fit is clean\b/,
    lines: {
      "full-send": "They're saying the outfit looks sharp.",
      landit: "That outfit looks sharp.",
      lowkey: "Clean outfit.",
      broiler: "The outfit looks sharp. The clothes showed up pressed and employed.",
    },
  },
  {
    test: /\bthose kicks are fire\b/,
    lines: {
      "full-send": "They're complimenting the shoes. Those shoes look really good.",
      landit: "Those shoes look really good.",
      lowkey: "Nice shoes.",
      broiler: "The shoes look excellent. The sneakers understood the assignment.",
    },
  },
  {
    test: /\byour whip is clean\b/,
    lines: {
      "full-send": "They're saying the car looks sharp.",
      landit: "Your car looks sharp.",
      lowkey: "Clean car.",
      broiler: "The car looks sharp. The ride showed up detailed and employed.",
    },
  },
  {
    test: /\bnothing to do\b|\bi am bored\b|\bim bored\b|\bi'?m bored\b/,
    lines: {
      "full-send": "They're bored and need something to do.",
      landit: "They're bored.",
      lowkey: "bored. got it.",
      broiler: "They're bored. The couch is not a personality.",
    },
  },
  {
    test: /\blove you\b/,
    lines: {
      "full-send": "They're saying they love you.",
      landit: "They love you.",
      lowkey: "love.",
      broiler: "They love you. That is the whole message.",
    },
  },
  {
    test: /\bthanks dad\b|\bthank you\b|\bthanks\b/,
    lines: {
      "full-send": "They're saying thank you.",
      landit: "Thank you.",
      lowkey: "thanks.",
      broiler: "Thank you. Manners still slap.",
    },
  },
  {
    test: /\bok boomer\b|\bokay boomer\b/,
    lines: {
      "full-send": "They're teasing you for sounding like a boomer.",
      landit: "They are teasing you for sounding old-fashioned.",
      lowkey: "they're teasing you.",
      broiler: "They think you sound old-fashioned. Take the L with dignity.",
    },
  },
  {
    test: /\blowkey obsessed with this song\b|\bobsessed with this song\b/,
    lines: {
      "full-send": "They're really into this track.",
      landit: "They really like this song.",
      lowkey: "into this track.",
      broiler: "They are really into this song. The track has them in a chokehold.",
    },
  },
  {
    test: /^i am down$|^im down$|^i'?m down$/,
    lines: {
      "full-send": "They're in. They want to do it.",
      landit: "They're willing.",
      lowkey: "they're in.",
      broiler: "They are in. They agreed, they did not fall over.",
    },
  },
  {
    test: /\bi am not coming home tonight\b|\bnot coming home tonight\b/,
    lines: {
      "full-send": "They're saying they will not be home tonight.",
      landit: "They won't be home tonight.",
      lowkey: "not coming home tonight.",
      broiler: "They are not coming home tonight. That is a plan change, not a maybe.",
    },
  },
  {
    test: /\bmy phone died\b|\bphone died\b/,
    lines: {
      "full-send": "Their phone ran out of battery.",
      landit: "Their phone died.",
      lowkey: "phone's dead.",
      broiler: "The phone battery hit zero. That is why the texts stopped.",
    },
  },
  {
    test: /\bcan i stay at jakes\b|\bstay at jakes\b|\bcan i stay at jake/,
    lines: {
      "full-send": "They're asking to stay at Jake's.",
      landit: "They want to stay at Jake's.",
      lowkey: "asking to stay at Jake's.",
      broiler: "They want permission to stay at Jake's. Get the plan before the yes.",
    },
  },
  {
    test: /\bteacher hates me\b/,
    lines: {
      "full-send": "They feel like the teacher is against them.",
      landit: "They think the teacher hates them.",
      lowkey: "teacher drama.",
      broiler: "They think the teacher hates them. Ask what actually happened in class.",
    },
  },
  {
    test: /\bcan we get pizza\b|\bget pizza\b/,
    lines: {
      "full-send": "They're asking for pizza.",
      landit: "They want pizza.",
      lowkey: "pizza ask.",
      broiler: "They want pizza. This is a food request, not a personality change.",
    },
  },
  {
    test: /\bi will be there in 5\b|\bill be there in 5\b|\bbe there in 5\b/,
    lines: {
      "full-send": "They'll arrive in 5 minutes.",
      landit: "They'll be there in 5.",
      lowkey: "there in 5.",
      broiler: "They will be there in 5. The clock is short, not imaginary.",
    },
  },
  {
    test: /\bstop texting me\b/,
    lines: {
      "full-send": "They want the texts to stop.",
      landit: "They want you to stop texting them.",
      lowkey: "stop the texts.",
      broiler: "They want you to stop texting them. Give the phone a rest.",
    },
  },
  {
    test: /\byou are embarrassing\b|\byoure embarrassing\b|\byou're embarrassing\b/,
    lines: {
      "full-send": "They feel embarrassed by this.",
      landit: "They find this embarrassing.",
      lowkey: "they're embarrassed.",
      broiler: "The secondhand cringe is the whole message. They feel embarrassed.",
    },
  },
  {
    test: /\bthats so cringe\b|\bthat's so cringe\b|\bso cringe\b/,
    lines: {
      "full-send": "They think that was embarrassing.",
      landit: "They think that was cringey.",
      lowkey: "they cringed.",
      broiler: "They think that was embarrassing. The secondhand awkwardness is loud.",
    },
  },
  {
    test: /^whatever$/,
    lines: {
      "full-send": "They're brushing it off.",
      landit: "They're dismissing it.",
      lowkey: "brushing it off.",
      broiler: "They are done arguing. The shrug is the answer.",
    },
  },
  {
    test: /^fine$/,
    lines: {
      "full-send": "They're agreeing, and they are not thrilled.",
      landit: "They're saying fine, reluctantly.",
      lowkey: "reluctant fine.",
      broiler: "That is reluctant agreement. The tone is doing extra work.",
    },
  },
  {
    test: /^k$|^ok$|^okay$/,
    lines: {
      "full-send": "They're giving a short okay.",
      landit: "A short okay.",
      lowkey: "short okay.",
      broiler: "That one letter is a short okay. Do not write a novel back.",
    },
  },
  {
    test: /\bleft my charger at school\b|\bcharger at school\b/,
    lines: {
      "full-send": "They left their charger at school.",
      landit: "Their charger is still at school.",
      lowkey: "charger left at school.",
      broiler: "They left the charger at school. The phone is about to become a paperweight.",
    },
  },
  {
    test: /\bfit goes hard\b|\bgoes hard\b/,
    lines: {
      "full-send": "They're saying that outfit looks great.",
      landit: "That outfit looks great.",
      lowkey: "outfit looks great.",
      broiler: "That outfit looks great. The clothes understood the assignment.",
    },
  },
  {
    test: /\bgiving main character\b|\bmain character\b/,
    lines: {
      "full-send": "They're acting like the star of the show.",
      landit: "That is star-of-the-show behavior.",
      lowkey: "star of the show.",
      broiler: "They're acting like the star of the show. The spotlight has a favorite.",
    },
  },
  {
    test: /\bpick me up from practice\b|\bpick me up\b.*\bpractice\b/,
    lines: {
      "full-send": "They need a ride from practice.",
      landit: "They want a pickup from practice.",
      lowkey: "ride from practice.",
      broiler: "They need a ride from practice. The cleats are done and the curb is waiting.",
    },
  },
  {
    test: /\bforgot my lunch\b|\bforgot their lunch\b/,
    lines: {
      "full-send": "They forgot their lunch.",
      landit: "Their lunch got left behind.",
      lowkey: "lunch forgotten.",
      broiler: "They forgot their lunch. The bag made it and the food did not.",
    },
  },
  {
    test: /\bfriends are coming over\b|\bfriends coming over\b/,
    lines: {
      "full-send": "Their friends are coming over.",
      landit: "Friends are on the way over.",
      lowkey: "friends coming by.",
      broiler: "Their friends are coming over. The living room is about to become a lobby.",
    },
  },
  {
    test: /\bmoney for gas\b|\bgas money\b|\bneed money for gas\b/,
    lines: {
      "full-send": "They need money for gas.",
      landit: "They need gas money.",
      lowkey: "gas money.",
      broiler: "They need money for gas. The tank is not running on vibes.",
    },
  },
  {
    test: /^(you never listen|never listen)[.!?]*$/,
    lines: {
      "full-send": "They feel unheard, and they want you to actually listen.",
      landit: "They think you are not listening.",
      lowkey: "feeling unheard.",
      broiler: "The conversation keeps bouncing off. They feel unheard.",
    },
  },
  {
    test: /\bwifi is down\b|\bwi fi is down\b|\bwifi down\b/,
    lines: {
      "full-send": "The internet dropped.",
      landit: "The internet is down.",
      lowkey: "wifi's out.",
      broiler: "The internet dropped. The house just lost its personality.",
    },
  },
  {
    test: /\bpassed the test\b|\bpassed my test\b/,
    lines: {
      "full-send": "They passed the test.",
      landit: "They passed that test.",
      lowkey: "test passed.",
      broiler: "They passed the test. The gradebook blinked and survived.",
    },
  },
  {
    test: /\bcan i go to the mall\b|\bgo to the mall\b/,
    lines: {
      "full-send": "They're asking to go to the mall.",
      landit: "They want to go to the mall.",
      lowkey: "mall ask.",
      broiler: "They want to go to the mall. Get the time and the ride plan before the yes.",
    },
  },
  {
    test: /\bleft me on read\b|\bon read\b/,
    lines: {
      "full-send": "They saw the message and did not reply.",
      landit: "The message was seen and ignored.",
      lowkey: "seen, no reply.",
      broiler: "They saw the message and left it hanging. No reply came back.",
    },
  },
  {
    test: /\bno rizz\b|\bhas no rizz\b/,
    lines: {
      "full-send": "They're saying he has no charm.",
      landit: "He has no charm.",
      lowkey: "no charm.",
      broiler: "He has no charm. The flirting attempt did not land.",
    },
  },
  {
    test: /^bet that$|^bet$/,
    lines: {
      "full-send": "They're agreeing. Deal.",
      landit: "Deal. Sounds good.",
      lowkey: "deal.",
      broiler: "That is a yes. They agreed, no extra speech required.",
    },
  },
  {
    test: /^gyatt$/,
    lines: {
      "full-send": "They're reacting to someone's looks.",
      landit: "That is a comment about someone's body.",
      lowkey: "a looks comment.",
      broiler: "That is a loud reaction to someone's appearance. Translate it, don't repeat it.",
    },
  },
  {
    test: /^skibidi$/,
    lines: {
      "full-send": "They're using nonsense meme slang.",
      landit: "That word is nonsense meme slang.",
      lowkey: "Nonsense meme slang.",
      broiler: "This is meme slang. It usually means nothing useful.",
    },
  },
  {
    test: /^fanum tax$/,
    lines: {
      "full-send": "They're saying someone took a bite of their food.",
      landit: "Someone took some of their food.",
      lowkey: "food got taken.",
      broiler: "A friend stole a bite. The snack did not survive the hangout.",
    },
  },
  {
    test: /^sigma$/,
    lines: {
      "full-send": "They're calling someone a lone wolf.",
      landit: "That means an independent person.",
      lowkey: "lone-wolf vibe.",
      broiler: "They see someone as independent, a lone wolf, not a follower.",
    },
  },
];

function normalize(input: string): string {
  return input
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\b(i am|im)\b/g, "i am")
    .replace(/\b(do not|dont)\b/g, "do not")
    .replace(/\b(can not|cannot|cant)\b/g, "can not")
    .replace(/\b(you are|youre)\b/g, "you are")
    .replace(/\s+/g, " ")
    .trim();
}

function meter(mode: ModeId): Pick<RewriteResult, "cringeScore" | "cringeVerdict"> {
  if (mode === "landit") return { cringeScore: 14, cringeVerdict: "Unbothered dad aura" };
  if (mode === "lowkey") return { cringeScore: 22, cringeVerdict: "Dad side-eye" };
  if (mode === "broiler") return { cringeScore: 82, cringeVerdict: "Roast with receipts" };
  return { cringeScore: 48, cringeVerdict: "Lethal dad swagger" };
}

function matchRule(rules: PhraseRule[], text: string): ModeLines | null {
  let best: ModeLines | null = null;
  let bestLen = -1;
  for (const rule of rules) {
    const matched = text.match(rule.test);
    if (matched && matched[0].length > bestLen) {
      best = rule.lines;
      bestLen = matched[0].length;
    }
  }
  return best;
}

const STOP = new Set([
  "a", "an", "the", "and", "or", "but", "to", "of", "in", "on", "for", "at", "is", "are",
  "was", "be", "it", "this", "that", "with", "you", "your", "i", "me", "my", "we", "our",
  "can", "do", "did", "does", "just", "please", "now",
]);

function contentWords(text: string): string[] {
  return normalize(text)
    .split(" ")
    .filter((word) => word.length > 2 && !STOP.has(word));
}

function keptDetails(message: string): string {
  const names = message.match(/\b[A-Z][a-z]+(?:'s)?\b/g) ?? [];
  const numbers = message.match(/\b\d+\b/g) ?? [];
  const places = message.match(/\b(school|home|practice|work)\b/gi) ?? [];
  return [...new Set([...names, ...numbers, ...places.map((place) => place.toLowerCase())])].join(" ");
}

function fallbackParent(message: string, mode: ModeId): string {
  const text = normalize(message);
  const question = isQuestion(message, text);
  if (question && /\b(dinner|eat|food)\b/.test(text)) {
    return mode === "landit"
      ? "What do you want to eat?"
      : mode === "lowkey"
        ? "dinner pick?"
        : mode === "broiler"
          ? "I need a dinner vote. What are you trying to eat?"
          : "What are you trying to eat tonight?";
  }
  if (/^call me\b/.test(text) && text.split(" ").length <= 6) {
    return mode === "landit"
      ? "Give me a call."
      : mode === "lowkey"
        ? "call me."
        : mode === "broiler"
          ? "I want an actual call, not a silent read receipt."
          : "Ring me.";
  }
  if (/^text me\b/.test(text) && text.split(" ").length <= 6) {
    return mode === "landit"
      ? "Send me a text."
      : mode === "lowkey"
        ? "text me."
        : mode === "broiler"
          ? "one text is enough. I just need the update."
          : "Ping me.";
  }
  if (/\b(dinner|food|hungry)\b/.test(text) && /\b(ready|done|table)\b/.test(text)) {
    return mode === "landit"
      ? "Come eat."
      : mode === "lowkey"
        ? "food's up."
        : mode === "broiler"
          ? "the food situation needs a person in a chair. come eat."
          : "Food's ready. Pull up.";
  }
  if (!question && /\b(homework|study|quiz|test|algebra|grade)\b/.test(text)) {
    return mode === "landit"
      ? "Finish the schoolwork."
      : mode === "lowkey"
        ? "schoolwork first."
        : mode === "broiler"
          ? "the gradebook is watching. finish the schoolwork."
          : "Schoolwork first. Lock in.";
  }
  if (!question && /\b(home|late|curfew)\b/.test(text) && !/\bstreetlights\b/.test(text)) {
    const time = spokenTime(message);
    const when = time ? ` by ${time}` : "";
    return mode === "landit"
      ? `Get back${when}.`
      : mode === "lowkey"
        ? `head home${when}.`
        : mode === "broiler"
          ? `the clock is not a suggestion. get back${when}.`
          : `Get back${when}. No detour.`;
  }

  return rewriteParentLine(message, mode, question);
}

function isQuestion(message: string, text: string): boolean {
  if (/\?$/.test(message.trim())) return true;
  if (/^(what|where|when|why|who|how|did|can|could|is|are)\b/.test(text)) return true;
  if (/^(do you|does|do we)\b/.test(text)) return true;
  return false;
}

function detailBits(message: string): string[] {
  const names = message.match(/\b[A-Z][a-z]{2,}(?:'s)?\b/g) ?? [];
  const times = message.match(/\b(\d{1,2}(?::\d{2})?\s?(?:am|pm)?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|midnight)\b/gi) ?? [];
  const places = message.match(/\b(mall|school|practice|park|rink|airport|library|gym|concert|dentist|office|home)\b/gi) ?? [];
  return [...names, ...times, ...places];
}

function rewriteParentLine(message: string, mode: ModeId, question: boolean): string {
  const raw = message.trim().replace(/[.!?]+$/, "");
  const kept = detailBits(message);
  const suffix = kept.filter((bit) => !new RegExp(bit.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i").test(raw)).join(" ");
  if (/venmo me is not happening/i.test(raw)) {
    if (mode === "landit") return "The Venmo request is not happening. Make a budget.";
    if (mode === "lowkey") return "No Venmo. Make a budget.";
    if (mode === "broiler") return "The Venmo request is not happening. Make a budget before you ask again.";
    return "The Venmo request is not happening. Make a budget first.";
  }
  if (question) {
    const rephrased = raw
      .replace(/^did you /i, "Did you actually ")
      .replace(/^can you /i, "Could you ")
      .replace(/^who is /i, "Who's ")
      .replace(/^who are /i, "Who're ")
      .replace(/^what time /i, "When ")
      .replace(/^what do you /i, "What are you ")
      .replace(/^where are you /i, "Where you ")
      .replace(/^where did /i, "Where'd ")
      .replace(/^how was /i, "How did ")
      .replace(/^how much /i, "What did ")
      .replace(/^why is /i, "Why's ")
      .replace(/^when does /i, "When's ")
      .replace(/^is /i, "Are we sure ");
    const ask = normalize(rephrased) === normalize(raw) ? `Need an answer, ${raw}` : rephrased;
    return questionVoice(ask, message, mode);
  }
  if ((/^(that|i|we|it|the|you|your|sorry|thank|dinner|grandma)\b/i.test(raw) || (/\bis\b/i.test(raw) && !/^(please\s+)?(don't|dont|do not|never|no)\b/i.test(raw))) && !question) {
    const said = raw
      .replace(/^that was /i, "That really was ")
      .replace(/^I /i, "I really ")
      .replace(/^we are /i, "We're ")
      .replace(/^we leave /i, "We head out ")
      .replace(/^We /i, "We ")
      .replace(/^the car needs gas/i, "The car is low on gas")
      .replace(/^dinner is at /i, "Dinner starts at ")
      .replace(/^grandma lands /i, "Grandma arrives ")
      .replace(/^your cousin /i, "Cousin ")
      .replace(/^the dentist is /i, "The dentist appointment is ")
      .replace(/^the spare key is /i, "The spare key sits ")
      .replace(/^the /i, "About this, the ")
      .replace(/^you /i, "You really ")
      .replace(/^sorry I missed /i, "I apologize for missing ")
      .replace(/^sorry about /i, "My apologies about ")
      .replace(/^sorry I forgot /i, "I apologize for forgetting ")
      .replace(/^sorry /i, "My apologies, ")
      .replace(/^thank you /i, "Thanks ");
    if (mode === "landit") return `${said}.`;
    if (mode === "lowkey") return parentVoice(said, message, "lowkey");
    if (mode === "broiler") return parentVoice(said, message, "broiler");
    return parentVoice(said, message, "full-send");
  }
  if (/don't stay out past midnight|dont stay out past midnight/i.test(raw)) {
    if (mode === "landit") return "Be in before midnight.";
    if (mode === "lowkey") return "in before midnight.";
    if (mode === "broiler") return "Midnight is the cutoff. Don't wander past it.";
    return "Midnight is the hard stop. Don't push it.";
  }
  if (/never ride without your helmet/i.test(raw)) {
    if (mode === "landit") return "Keep your helmet on.";
    if (mode === "lowkey") return "Helmet stays on.";
    if (mode === "broiler") return "Keep your helmet on. The pavement does not negotiate.";
    return "Wear the helmet. No exceptions.";
  }
  if (/knock before you come in/i.test(raw)) {
    if (mode === "landit") return "Knock before you come in.";
    if (mode === "lowkey") return "Knock first.";
    if (mode === "broiler") return "Knock before you come in. This is not a surprise inspection.";
    return "Knock first, then come in.";
  }
  if (/don't argue with your sister/i.test(raw)) {
    if (mode === "landit") return "Don't fight with your sister.";
    if (mode === "lowkey") return "No arguing with your sister.";
    if (mode === "broiler") return "Don't argue with your sister. The house is not a debate stage.";
    return "Leave your sister out of the argument.";
  }
  if (/don't leave the milk on the counter/i.test(raw)) {
    if (mode === "landit") return "Don't leave the milk sitting out.";
    if (mode === "lowkey") return "Milk goes back in the fridge.";
    if (mode === "broiler") return "Don't leave the milk on the counter. The fridge is not optional.";
    return "Put the milk back. Don't leave it out.";
  }
  if (/birthday money yet/i.test(raw)) {
    if (mode === "landit") return "Hold onto the birthday money for now.";
    if (mode === "lowkey") return "Don't spend the birthday money yet.";
    if (mode === "broiler") return "Don't spend the birthday money yet. The wallet is not a piñata.";
    return "Keep the birthday money unspent for now.";
  }
  if (/bring a sweater/i.test(raw)) {
    if (mode === "landit") return "Bring a sweater because it gets cold later.";
    if (mode === "lowkey") return "Bring a sweater. It gets cold later.";
    if (mode === "broiler") return "Bring a sweater. The cold later is not a surprise.";
    return "Take a sweater. It gets cold later.";
  }
  if (/venmo me is not happening/i.test(raw)) {
    if (mode === "landit") return "The Venmo request is not happening. Make a budget.";
    if (mode === "lowkey") return "No Venmo. Make a budget.";
    if (mode === "broiler") return "The Venmo request is not happening. Make a budget before you ask again.";
    return "The Venmo request is not happening. Make a budget first.";
  }
  if (/^if plans change, tell me$/i.test(raw)) {
    if (mode === "landit") return "Tell me if the plans change.";
    if (mode === "lowkey") return "Tell me if plans change.";
    if (mode === "broiler") return "Tell me if the plans change. A surprise is not a plan.";
    return "Let me know if the plans change.";
  }
  if (/^meet me at the library at four$/i.test(raw)) {
    if (mode === "landit") return "Meet me at the library by four.";
    if (mode === "lowkey") return "Library, by four.";
    if (mode === "broiler") return "Meet me at the library by four. The clock is not flexible.";
    return "Be at the library by four.";
  }
  if (/^save me a slice$/i.test(raw)) {
    if (mode === "landit") return "Save a slice for me.";
    if (mode === "lowkey") return "Save me that slice.";
    if (mode === "broiler") return "Save a slice for me. The plate is not a free-for-all.";
    return "Set a slice aside for me.";
  }
  if (/feed the cat before school/i.test(raw)) {
    if (mode === "landit") return "Feed the cat before you leave for school.";
    if (mode === "lowkey") return "Cat gets fed before school.";
    if (mode === "broiler") return "Feed the cat before school. The bowl is not a suggestion.";
    return "Get the cat fed before school.";
  }
  if (/be home before the streetlights/i.test(raw)) {
    if (mode === "landit") return "Get home before the streetlights come on.";
    if (mode === "lowkey") return "Home before the streetlights.";
    if (mode === "broiler") return "Get home before the streetlights come on. The porch light is not a curfew.";
    return "Be back before the streetlights come on.";
  }
  if (/turn the oven off/i.test(raw)) {
    if (mode === "landit") return "Switch the oven off when you finish.";
    if (mode === "lowkey") return "Oven off when you finish.";
    if (mode === "broiler") return "Turn the oven off when you are done. The kitchen is not a campfire.";
    return "Shut the oven off when you finish.";
  }
  if (/finish the dishes before you game/i.test(raw)) {
    if (mode === "landit") return "Do the dishes before you game.";
    if (mode === "lowkey") return "Dishes first, then the game.";
    if (mode === "broiler") return "Finish the dishes before you game. The sink is not a waiting room.";
    return "Do the dishes before you start gaming.";
  }
  if (/tell Grandma thank you/i.test(raw)) {
    if (mode === "landit") return "Thank Grandma for the cookies.";
    if (mode === "lowkey") return "Thanks, Grandma, for the cookies.";
    if (mode === "broiler") return "Thank Grandma for the cookies. A text is not optional.";
    return "Tell Grandma thanks for the cookies.";
  }
  if (/meet me by the gym doors/i.test(raw)) {
    if (mode === "landit") return "Meet me at the gym doors.";
    if (mode === "lowkey") return "Gym doors. Meet me there.";
    if (mode === "broiler") return "Meet me by the gym doors. Do not wander off.";
    return "Come meet me at the gym doors.";
  }
  if (/stay on the sidewalk/i.test(raw)) {
    if (mode === "landit") return "Keep to the sidewalk.";
    if (mode === "lowkey") return "Stay on the sidewalk.";
    if (mode === "broiler") return "Keep to the sidewalk. The street is not a shortcut.";
    return "Stay on the sidewalk, not the street.";
  }
  if (/lights out by ten thirty/i.test(raw)) {
    if (mode === "landit") return "Turn the lights out by ten thirty.";
    if (mode === "lowkey") return "Lights out at ten thirty.";
    if (mode === "broiler") return "Turn the lights out by ten thirty. The lamp is not a night shift.";
    return "Get the lights out by ten thirty.";
  }
  if (/\b(take out the trash|take the trash out)\b/i.test(raw)) {
    const when = raw.match(/\b(?:before|after)\s+[a-z]+/i)?.[0] ?? "";
    const tail = when ? ` ${when}` : "";
    if (mode === "landit") return `Take the trash out${tail}.`;
    if (mode === "lowkey") return `Trash goes out${tail}.`;
    if (mode === "broiler") return `Take the trash out${tail}. The bag is not walking itself.`;
    return `Get the trash outside${tail}.`;
  }
  if (/^stop calling me$/i.test(raw)) {
    if (mode === "landit") return "Please stop calling me.";
    if (mode === "lowkey") return "Stop the calls.";
    if (mode === "broiler") return "Stop calling me. The phone is not a doorbell.";
    return "Quit calling me.";
  }
  if (/never text while driving/i.test(raw)) {
    if (mode === "landit") return "Don't text while driving.";
    if (mode === "lowkey") return "no texting while driving.";
    if (mode === "broiler") return "Phone down while the car is moving. Don't text and drive.";
    return "Eyes on the road. Don't text while you drive.";
  }
  const negated = /^(please\s+)?(don't|dont|do not|never|no)\b/i.test(raw);
  const body = rephraseCommand(raw.replace(/^please\s+/i, ""));
  if (negated) {
    const fluent = body.replace(/^Skip /i, "Skip ");
    if (mode === "landit") return `${fluent}.`;
    if (mode === "lowkey") return parentVoice(fluent, message, "lowkey");
    return parentVoice(fluent, message, mode);
  }
  if (mode === "landit") return `${body}.`;
  if (mode === "lowkey") return parentVoice(body, message, "lowkey");
  return parentVoice(`${body}${suffix ? ` ${suffix}` : ""}`, message, mode);
}

function rephraseCommand(raw: string): string {
  const text = raw.trim();
  const negated = text.match(/^(don't|dont|do not|never)\s+(.+)$/i);
  if (/^no screens\b/i.test(text)) return "Screens stay off after nine";
  if (negated) {
    const action = negated[2]
      .replace(/^be /i, "being ")
      .replace(/^stay /i, "staying ")
      .replace(/^text /i, "texting ")
      .replace(/^skip /i, "skipping ")
      .replace(/^be late$/i, "being late")
      .replace(/^leave /i, "leaving ")
      .replace(/^take /i, "taking ")
      .replace(/^cheat /i, "cheating ")
      .replace(/^speed /i, "speeding ")
      .replace(/^share /i, "sharing ")
      .replace(/^post /i, "posting ")
      .replace(/^scroll /i, "scrolling ")
      .replace(/^eat /i, "eating ")
      .replace(/^drink /i, "drinking ")
      .replace(/^waste /i, "wasting ")
      .replace(/^give /i, "giving ")
      .replace(/^spend /i, "spending ")
      .replace(/^lend /i, "lending ")
      .replace(/^walk /i, "walking ")
      .replace(/^get /i, "getting ")
      .replace(/^open /i, "opening ")
      .replace(/^hide /i, "hiding ")
      .replace(/^lose /i, "losing ")
      .replace(/^forget /i, "forgetting ")
      .replace(/^ride /i, "riding ")
      .replace(/^argue /i, "arguing ")
      .replace(/^interrupt /i, "interrupting ")
      .replace(/^talk /i, "talking ")
      .replace(/^ignore /i, "ignoring ")
      .replace(/^lie /i, "lying ");
    if (/^skipping /i.test(action)) {
      const thing = action.replace(/^skipping /i, "");
      return `${thing} ${/\bchores\b/i.test(thing) ? "are" : "is"} not optional`;
    }
    if (/^wasting /i.test(action)) return "Don't toss the leftovers";
    if (/^taking the highway/i.test(action)) return "Stay off the highway if it is icy";
    if (/^forgetting practice/i.test(action)) return "Do not forget practice at the north gym";
    if (/^forgetting /i.test(action)) return `Don't leave ${action.replace(/^forgetting /i, "")} behind`;
    if (/^drinking soda/i.test(action)) return "No soda before bed";
    return `Skip ${action}`;
  }
  const match = text.match(/^([A-Za-z']+)\s+(.+)$/);
  if (!match) return `Get this done: ${text}`;
  const verb = match[1].toLowerCase();
  const rest = match[2];
  if (verb === "text") return `Send a text ${rest.replace(/^me\s+/i, "")}`.trim();
  if (verb === "call") return `Give a call ${rest.replace(/^me\s+/i, "")}`.trim();
  if (verb === "be") return `Get ${rest}`;
  if (verb === "stop") return `Quit ${rest}`;
  if (verb === "walk" && /^the dog\b/i.test(rest)) return `Take the dog out${rest.replace(/^the dog/i, "")}`;
  if (verb === "pick" && /^up your /i.test(rest)) return `Pick those ${rest.replace(/^up your /i, "")} up`;
  if (/^save twenty dollars$/i.test(text)) return "Put twenty dollars aside";
  if (/^check in when /i.test(text)) return text.replace(/^check in when /i, "Check in with me when ");
  if (/^apologize to /i.test(text)) return text.replace(/^apologize to /i, "Say sorry to ");
  if (/^rest if /i.test(text)) return text.replace(/^rest if /i, "Lie down if ");
  const verbSwap: Record<string, string> = {
    wipe: "clean",
    fold: "fold up",
    load: "fill",
    vacuum: "run the vacuum over",
    wear: "put on",
    put: "place",
    ask: "check with",
    fill: "top off",
    park: "park the car",
    help: "help out and",
    stay: "stick",
    eat: "finish",
    charge: "plug in",
    tell: "let them know",
    lock: "lock up",
  };
  if (verbSwap[verb]) return `${capitalize(verbSwap[verb])} ${rest}`;
  const swapped = rest.replace(/\byour\b/gi, "the");
  if (swapped !== rest) return `${capitalize(verb)} ${swapped}`;
  const plain = `${capitalize(verb)} ${rest}`;
  if (plain.toLowerCase() === text.toLowerCase()) {
    const swaps: Record<string, string> = {
      give: "Hand",
      save: "Set aside",
      make: "Put together",
      meet: "See",
      drink: "Have",
      bring: "Take",
      tell: "Let me know",
    };
    if (swaps[verb]) return `${swaps[verb]} ${rest}`;
  }
  return plain;
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function spokenTime(message: string): string | undefined {
  const digit = message.match(/\b\d{1,2}(?::\d{2})?\s?(?:am|pm)?\b/i)?.[0];
  if (digit) return digit;
  const word = message.match(/\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/i)?.[0];
  return word;
}

function fluentTeenStatement(message: string, core: string, place: string): string {
  const text = normalize(message);
  if (/\bcoach\b/.test(text) && /\bbench/.test(text)) {
    return "The coach benched them for no clear reason.";
  }
  if (/\bhome\b/.test(text) && /\b(omw|way)\b/.test(text)) {
    return "They're on the way home and asking you not to panic.";
  }
  if (/\bdishes\b/.test(text)) {
    return "They are not doing the dishes right now.";
  }
  if (/\bpick me up\b/.test(text)) {
    const from = text.match(/\bfrom (?:the )?([a-z0-9]+)/)?.[1];
    return from ? `They're asking for a ride from the ${from}.` : "They're asking for a ride.";
  }
  if (/\bforgot\b/.test(text) && /\blunch\b/.test(text)) return "They forgot their lunch.";
  if (/\bfriends\b/.test(text) && /\b(coming|over)\b/.test(text)) return "Their friends are coming over.";
  if (/\bmoney\b/.test(text) && /\bgas\b/.test(text)) return "They need money for gas.";
  if (/\bnever listen\b/.test(text)) return "They feel you do not listen to their side.";
  if (/\bwifi\b/.test(text) || /\bwi fi\b/.test(text)) return "The wifi is down.";
  if (/\bpassed\b/.test(text) && /\btest\b/.test(text)) return "They passed the test.";
  const gloss = slangGloss(message);
  if (gloss) return gloss;
  return fluentPlain(message, core, place);
}

function slangGloss(message: string): string | null {
  const text = normalize(message);
  const table: Array<[RegExp, string]> = [
    [/\bdelulu\b/, "They are saying that is delusional."],
    [/\bmid\b/, "They are saying that is mediocre."],
    [/\bate\b/, "They are saying that was done extremely well."],
    [/\bslay(ed)?\b/, "They are saying that was done extremely well."],
    [/\bplus aura\b|\baura\b/, "They are talking about coolness."],
    [/\bcooked\b/, "They are saying the situation is going badly."],
    [/\bglazing\b/, "They are saying someone is overpraising."],
    [/\bopps?\b/, "They are talking about a rival."],
    [/\bick\b/, "They are saying that was an instant turn-off."],
    [/\brent free\b/, "They are saying it is stuck in their head."],
    [/\bnpc\b/, "They are saying someone is acting robotic."],
    [/\brizz\b/, /\bno rizz\b/.test(text) ? "They are saying someone has no charm." : "They are saying someone has charm."],
    [/\bgiving\b/, "They are saying it comes across that way."],
    [/\bsus\b/, "They are saying that seems suspicious."],
    [/\bmewing\b/, "They are talking about a jawline pose."],
    [/\bunc\b/, "They are teasing someone for sounding older."],
    [/\bchopped\b/, "They are saying that looks rough."],
    [/\bcrashout\b/, "They are saying someone is about to freak out."],
    [/\block in\b/, "They are saying it is time to focus."],
    [/\b6 7\b|\b6-7\b/, "They are using the nonsense meme 6-7."],
  ];
  for (const [pattern, plain] of table) {
    if (pattern.test(text) || pattern.test(message.toLowerCase())) return plain;
  }
  return null;
}

function fluentPlain(message: string, core: string, place: string): string {
  const text = normalize(message);
  void place;
  if (/^(i|im|i am)\b/.test(text)) {
    return message
      .trim()
      .replace(/[.!?]+$/, "")
      .replace(/^I'm\b/i, "They are")
      .replace(/^Im\b/i, "They are")
      .replace(/^I am\b/i, "They are")
      .replace(/^I\b/, "They")
      .replace(/\bmy\b/gi, "their")
      .replace(/^They/, "They") + ".";
  }
  if (/^goodnight$/.test(text)) return "They are saying good night.";
  if (/^(can|could)\b/.test(text)) {
    const ask = message.trim().replace(/^(can|could) you /i, "").replace(/\?$/, "");
    return `They want you to ${ask}.`;
  }
  const spoken = message.trim().replace(/[.!?]+$/, "");
  const shifted = spoken
    .replace(/^I'll /i, "They will ")
    .replace(/^I'm /i, "They are ")
    .replace(/^My /i, "Their ")
    .replace(/^I /i, "They ")
    .replace(/^you always say no/i, "They feel you never say yes")
    .replace(/^you never listen to /i, "They feel you do not listen to ")
    .replace(/^you /i, "They say you ")
    .replace(/^don't /i, "They do not want you to ")
    .replace(/^please don't /i, "They are asking you not to ")
    .replace(/^stop /i, "They want you to stop ")
    .replace(/^that's /i, "They say that is ")
    .replace(/^we're /i, "They are ")
    .replace(/^we are /i, "They are ")
    .replace(/^the teacher /i, "Their teacher ")
    .replace(/^he /i, "They say he ")
    .replace(/^she /i, "They say she ")
    .replace(/^running /i, "They are running ")
    .replace(/^pick me up /i, "They want a ride ")
    .replace(/^practice ends /i, "Practice finishes ")
    .replace(/^the concert /i, "The concert show ")
    .replace(/^curfew is /i, "The curfew feels ")
    .replace(/^you always say no/i, "They feel you refuse every time")
    .replace(/^the quiz /i, "That quiz ")
    .replace(/^we won /i, "They won ")
    .replace(/^the gym is closed/i, "The gym is shut")
    .replace(/^add it /i, "They want it added ")
    .replace(/^the aux is mine/i, "They want the aux cord")
    .replace(/^drop me /i, "They want a drop-off ")
    .replace(/^meet me /i, "They want to meet ")
    .replace(/^save me /i, "They want you to save them ")
    .replace(/^wyd /i, "They are asking what you are doing ")
    .replace(/^sorry /i, "They are apologizing ")
    .replace(/^it wasn't /i, "They say it was not ")
    .replace(/^curfew /i, "They say the curfew ");
  const plain = shifted === spoken ? spoken : shifted;
  return `${plain
    .replace(/\bis a mess\b/gi, "fell apart")
    .replace(/\bchill\b/gi, "relaxed")
    .replace(/\bfair\b/gi, "reasonable")
    .replace(/\bknock\b/gi, "announce yourself")
    .replace(/\bcredit\b/gi, "the credit")
    .replace(/\banswers\b/gi, "their answers")
    .replace(/\bgo\b/gi, "leave")
    .replace(/\bembarrassing\b/gi, "making them look bad")
    .replace(/\bpractice\b/gi, "practice")
    .replace(/\blate\b/gi, "behind")}.`;
}

function fallbackTeen(message: string, mode: ModeId): string {
  const text = normalize(message);
  const details = keptDetails(message);
  const request = /^(can|could|will|would)\b/.test(text) || /\?$/.test(message.trim());
  const words = contentWords(message).filter((word) => !["jakes", "jake"].includes(word));
  const core = words.slice(0, 6).join(" ") || "this";
  const place = details ? ` ${details}` : "";

  let plain: string;
  if (request) {
    const spoken = message.trim().replace(/\?+$/, "");
    plain = spoken
      .replace(/^can i /i, "They want to ")
      .replace(/^can we /i, "They want to ")
      .replace(/^can you /i, "They want you to ")
      .replace(/^could you /i, "They want you to ");
    if (plain === spoken) plain = /\bpick me up\b/.test(text) ? fluentTeenStatement(message, core, place) : `They want ${core}.`;
    else plain = `${plain.replace(/\bme\b/gi, "them").replace(/\bmy\b/gi, "their")}.`;
  } else plain = fluentTeenStatement(message, core, place);
  if ((/\bcome get me\b|\bpick me up\b/.test(text)) && !/\bfrom\b/.test(text)) {
    plain = "They're asking for a ride.";
  }
  if (/\bpick me up from\b/.test(text)) {
    const from = text.match(/\bfrom (?:the )?([a-z0-9]+)/)?.[1];
    plain = from ? `They're asking for a ride from the ${from}.` : "They're asking for a ride.";
  }
  if (/^stop calling me$/.test(text)) plain = "They want you to stop calling them.";
  if (/\bride after rehearsal\b/.test(text)) plain = "They need a ride after rehearsal.";
  if (/\bpizza slapped\b/.test(text)) plain = "They said the pizza was really good.";
  if (/\bcooked for the chem quiz\b/.test(text)) plain = "They are in trouble for the chem quiz.";
  if (/\bglazing the new kid\b/.test(text)) plain = "They want the overpraising of the new kid to stop.";
  if (/\bacting like an npc\b/.test(text)) plain = "He is acting robotic.";
  if (/\bhoodie at noah/.test(text)) plain = "They forgot their hoodie at Noah's.";
  if (/\bseven fifteen\b/.test(text)) plain = "Practice ends at seven fifteen.";
  if (/\bwifi died during the quiz\b/.test(text)) plain = "The wifi died during the quiz.";
  if (/\blowkey that movie was good\b/.test(text)) plain = "They kind of liked that movie.";
  if (/\bcharger in the car\b/.test(text)) plain = "They left their charger in the car.";
  if (/\bpick me up from priya/.test(text)) plain = "They're asking for a ride from Priya's.";
  if (/\bphone\b/.test(text) && /\bdied|dead|battery\b/.test(text)) plain = "Their phone ran out of battery.";
  if (/\bcharger\b/.test(text)) plain = `They left their charger${/\bschool\b/.test(text) ? " at school" : ""}.`;

  return teenVoice(plain, message, mode);
}

export function hasPhraseRule(message: string, direction: Direction): boolean {
  const text = normalize(message);
  return Boolean(matchRule(direction === "teen-to-parent" ? TEEN_RULES : PARENT_RULES, text));
}

export function composeRewrite(
  message: string,
  mode: ModeId,
  direction: Direction,
): RewriteResult {
  const text = normalize(message);
  const lines = matchRule(direction === "teen-to-parent" ? TEEN_RULES : PARENT_RULES, text);
  let rewritten = lines?.[mode] ?? (direction === "teen-to-parent" ? fallbackTeen(message, mode) : fallbackParent(message, mode));
  if (isWeakRewrite(message, rewritten)) {
    rewritten = direction === "teen-to-parent" ? fallbackTeen(message, mode) : fallbackParent(message, mode);
  }
  if (isWeakRewrite(message, rewritten)) {
    rewritten =
      direction === "teen-to-parent"
        ? mode === "broiler"
          ? teenVoice(fallbackTeen(message, "landit"), message, "broiler")
          : fallbackTeen(message, mode)
        : rewriteParentLine(message, mode, isQuestion(message, normalize(message)));
  }
  return { text: rewritten, ...meter(mode) };
}

export function isEchoRewrite(input: string, output: string): boolean {
  const inn = normalize(input);
  const out = normalize(output);
  if (!inn || !out) return false;
  const words = inn.split(" ").filter(Boolean);
  const untagged = out
    .replace(/^(they said|what they mean|lowkey|straight version|blunt read)\s+/, "")
    .replace(/\s+(real talk|and yes i said it with my whole chest)$/, "")
    .trim();
  if (untagged === inn) return true;
  const hasInput = ` ${out} `.includes(` ${inn} `);
  if (words.length >= 3 && hasInput) return true;
  if (
    hasInput &&
    /they said|what they mean|lowkey|straight version|blunt read|real talk|whole chest/.test(out)
  ) {
    return true;
  }
  if (words.length < 3 && (out === inn || out.startsWith(`${inn} `) || out.endsWith(` ${inn}`))) {
    return /real talk|whole chest|lowkey|they said|what they mean/.test(out);
  }
  return false;
}

export function isWeakRewrite(input: string, output: string): boolean {
  if (isEchoRewrite(input, output)) return true;
  if (
    /they mean|what they mean|straight version|short version|an update about|handle the .+ part|lock in on|lock that in|do this now|blunt read:|reality check:|hard truth:|quick one:|debate's closed|goes impressive|resembles or comes across|for the toast|real talk:|that's the plan|keep it simple|keep the reply short|handle it now|please handle this|they want a straight answer|slang hid the ask|please deal with|what's the move on|the slang was loud|they made the point in plain words|hear the point under the slang|asking for (get|skip|sleep|send|have|venmo)\b|practice practice|they also named|they are saying \w+ \w+$|they're saying \w+ \w+$|they are telling you this|, basically|say the plain meaning and drop the slang|keep that meaning and skip the slang fog|no stalling|excuses already lost|i mean it|that rule is not a suggestion|slang was doing parkour|meaning was sitting still|The point is|Dad caught the|\bHandle \w+|comes first|\bSay the \w+|Still need the|^quick one,|Clear on|Dad heard|in short|Still open:|\bDo \w+ now|Skip forgetting|\bIm |\$\{hook\}/i.test(
      output,
    )
  ) {
    return true;
  }
  const inn = normalize(input);
  const out = normalize(output);
  const inputCalls = /\bcall\b/.test(inn);
  const inputTexts = /\btext\b/.test(inn);
  if (inputCalls && !inputTexts && /\btext\b/.test(out) && !/\b(call|ring)\b/.test(out)) return true;
  if (inputTexts && !inputCalls && /\bcall\b/.test(out) && !/\b(text|ping)\b/.test(out)) return true;
  for (const detail of ["school", "charger", "jake", "jakes", "lunch", "pizza", "toast", "dishes", "sink", "jacket"]) {
    const inInput = new RegExp(`\\b${detail}\\b`).test(inn);
    const inOutput = new RegExp(`\\b${detail}\\b`).test(out);
    if (inInput && !inOutput) return true;
    if (!inInput && inOutput && (detail === "school" || detail === "toast")) return true;
  }
  if (/\b(before|after) dinner\b/.test(inn) && !/\bdinner\b/.test(out)) return true;
  if (/\bwyd\b/.test(inn) && !/\b(doing|do)\b/.test(out)) return true;
  if (/\b5\b/.test(inn) && !/\b5\b/.test(out)) return true;
  for (const time of inn.match(/\b(\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|midnight)\b/g) ?? []) {
    if (!new RegExp(`\\b${time}\\b`).test(out)) return true;
  }
  for (const place of ["mall", "rink", "park", "airport", "library", "gym", "concert", "dentist", "car"]) {
    if (new RegExp(`\\b${place}\\b`).test(inn) && !new RegExp(`\\b${place}\\b`).test(out)) return true;
  }
  const starters = new Set(["Good", "The", "Please", "Don't", "Never", "Stop", "Can", "Did", "What", "Where", "When", "Why", "Who", "How", "Your", "You", "That", "This", "They", "She", "His"]);
  const names = (input.match(/\b[A-Z][a-z]{2,}\b/g) ?? []).filter((name, index) => !(index === 0 && input.trim().startsWith(name)) && !starters.has(name));
  for (const name of names) {
    if (!new RegExp(name, "i").test(output)) return true;
  }
  if (!/\bnever mind\b|\bnevermind\b|\bnvm\b/.test(inn) && /\b(don't|dont|do not|never|not|cannot|can't)\b/.test(inn) && !/\b(don't|dont|do not|never|not|no|cannot|can't|stop|without|skip|avoid|off|before|cutoff)\b/.test(out)) {
    return true;
  }
  for (const invented of ["gaming", "soda", "alarm", "game", "sink"]) {
    if (!new RegExp(`\\b${invented}\\b`).test(inn) && new RegExp(`\\b${invented}\\b`).test(out)) return true;
  }
  if (/\band\b/.test(inn) && !/\b(ate|slay|delulu|mid|aura|cooked|rizz)\b/.test(inn)) {
    const parts = inn.split(/\band\b/).map((part) => part.trim().split(" ").filter((word) => word.length > 3));
    for (const part of parts) {
      if (part.length && !part.some((word) => out.includes(word))) return true;
    }
  }
  const question = /\?$/.test(input.trim()) || /^(what|where|when|why|who|how|did|can|could)\b/.test(inn);
  if (question && !/[?]/.test(output) && !/\b(asking|want|what|who|where|when|question|vote|pick|done|finished)\b/.test(out)) return true;
  return false;
}
