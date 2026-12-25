export const MODE_IDS = ["full-send", "landit", "lowkey", "broiler"] as const;

export type ModeId = (typeof MODE_IDS)[number];

export const DIRECTION_IDS = ["parent-to-teen", "teen-to-parent"] as const;

export type Direction = (typeof DIRECTION_IDS)[number];

export const SPICE_LEVELS = ["mild", "standard", "extra"] as const;

export type SpiceLevel = (typeof SPICE_LEVELS)[number];

export type ModeDefinition = {
  id: ModeId;
  name: string;
  tagline: string;
  description: string;
  premium: boolean;
};

export const MODES: ModeDefinition[] = [
  {
    id: "full-send",
    name: "Full Send",
    tagline: "Main mode",
    description: "Natural, punchy teen slang. The everyday parent-to-teen rewrite.",
    premium: false,
  },
  {
    id: "landit",
    name: "LandIt",
    tagline: "No cringe",
    description: "Makes it land. Strips lecture energy so a teen might actually hear it.",
    premium: false,
  },
  {
    id: "lowkey",
    name: "Lowkey",
    tagline: "Light touch",
    description: "Subtle nudges, minor pokes, and gentle corrections.",
    premium: false,
  },
  {
    id: "broiler",
    name: "Broiler",
    tagline: "Pro roast",
    description: "Harsh, funny, slang-heavy. The viral one. Still delivers the ask.",
    premium: true,
  },
];

export const MAX_MESSAGE_LENGTH = 400;

export const EXAMPLE_PROMPTS = [
  "Clean your room before dinner",
  "Put your phone down and go to sleep",
  "Who left wet towels on the couch?",
  "Dinner's ready, come downstairs",
  "Finish your homework before you game",
] as const;

export const EXAMPLE_CHIPS = [
  { label: "Clean room", text: EXAMPLE_PROMPTS[0] },
  { label: "Phone down", text: EXAMPLE_PROMPTS[1] },
  { label: "Wet towels", text: EXAMPLE_PROMPTS[2] },
  { label: "Dinner ready", text: EXAMPLE_PROMPTS[3] },
  { label: "Homework", text: EXAMPLE_PROMPTS[4] },
] as const;

export const TEEN_EXAMPLE_PROMPTS = [
  "she's lowkey ghosting me and acting brand new with her new group ngl I'm crashing out",
  "bruh mr. davis cooked my grade for no reason ts pmo fr",
  "can I go to maya's tonight everyone is going it's not even a party",
  "idc I'm not doing the dishes rn",
  "wyd later can u pick me up",
] as const;

export const TEEN_EXAMPLE_CHIPS = [
  { label: "Ghosting", text: TEEN_EXAMPLE_PROMPTS[0] },
  { label: "Cooked grade", text: TEEN_EXAMPLE_PROMPTS[1] },
  { label: "Maya's", text: TEEN_EXAMPLE_PROMPTS[2] },
  { label: "Dishes", text: TEEN_EXAMPLE_PROMPTS[3] },
  { label: "Pickup", text: TEEN_EXAMPLE_PROMPTS[4] },
] as const;

export const MODE_COPY: Record<
  Direction,
  Record<ModeId, { tagline: string; description: string; blurb: string }>
> = {
  "parent-to-teen": {
    "full-send": {
      tagline: "Main mode",
      description: "Natural, punchy teen slang. The everyday parent-to-teen rewrite.",
      blurb: "Everyday slang.",
    },
    landit: {
      tagline: "No cringe",
      description: "Makes it land. Strips lecture energy so a teen might actually hear it.",
      blurb: "Zero lecture.",
    },
    lowkey: {
      tagline: "Light touch",
      description: "Subtle nudges, minor pokes, and gentle corrections.",
      blurb: "Light nudge.",
    },
    broiler: {
      tagline: "Pro roast",
      description: "Harsh, funny, slang-heavy. The viral one. Still delivers the ask.",
      blurb: "Full roast.",
    },
  },
  "teen-to-parent": {
    "full-send": {
      tagline: "Main mode",
      description: "Vivid, funny, crystal-clear plain English with the full emotional context.",
      blurb: "Full context.",
    },
    landit: {
      tagline: "No panic",
      description: "Calm, grounded real talk about what your teen actually means.",
      blurb: "No panic.",
    },
    lowkey: {
      tagline: "Light touch",
      description: "Gentle, reassuring, light-touch translation.",
      blurb: "Soft landing.",
    },
    broiler: {
      tagline: "Pro roast",
      description: "Brutally honest, hilariously blunt parent-reality translation.",
      blurb: "The real tea.",
    },
  },
};

export function isModeId(value: unknown): value is ModeId {
  return typeof value === "string" && (MODE_IDS as readonly string[]).includes(value);
}

export function isSpiceLevel(value: unknown): value is SpiceLevel {
  return typeof value === "string" && (SPICE_LEVELS as readonly string[]).includes(value);
}

export function isDirection(value: unknown): value is Direction {
  return typeof value === "string" && (DIRECTION_IDS as readonly string[]).includes(value);
}

export function oppositeDirection(direction: Direction): Direction {
  return direction === "parent-to-teen" ? "teen-to-parent" : "parent-to-teen";
}

export function exampleChipsFor(direction: Direction) {
  return direction === "teen-to-parent" ? TEEN_EXAMPLE_CHIPS : EXAMPLE_CHIPS;
}

export function getMode(id: ModeId): ModeDefinition {
  const mode = MODES.find((item) => item.id === id);
  if (!mode) {
    throw new Error(`Unknown mode: ${id}`);
  }
  return mode;
}
