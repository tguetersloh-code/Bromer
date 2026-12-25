export const MODE_IDS = ["full-send", "landit", "lowkey", "broiler"] as const;

export type ModeId = (typeof MODE_IDS)[number];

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

export function isModeId(value: unknown): value is ModeId {
  return typeof value === "string" && (MODE_IDS as readonly string[]).includes(value);
}

export function isSpiceLevel(value: unknown): value is SpiceLevel {
  return typeof value === "string" && (SPICE_LEVELS as readonly string[]).includes(value);
}

export function getMode(id: ModeId): ModeDefinition {
  const mode = MODES.find((item) => item.id === id);
  if (!mode) {
    throw new Error(`Unknown mode: ${id}`);
  }
  return mode;
}
