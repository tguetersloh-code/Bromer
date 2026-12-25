export const MODE_IDS = ["full-send", "landit", "lowkey", "broiler"] as const;

export type ModeId = (typeof MODE_IDS)[number];

export const DIRECTION_IDS = ["parent-to-teen", "teen-to-parent"] as const;

export type Direction = (typeof DIRECTION_IDS)[number];

export type ModeDefinition = {
  id: ModeId;
  name: string;
  description: string;
  premium: boolean;
};

export const MODES: ModeDefinition[] = [
  {
    id: "full-send",
    name: "Full Send",
    description: "Blunt, unapologetic dad-swagger accountability.",
    premium: false,
  },
  {
    id: "landit",
    name: "LandIt",
    description: "Dry, direct, zero-speech authority.",
    premium: false,
  },
  {
    id: "lowkey",
    name: "Lowkey",
    description: "Chill, understated side-eye.",
    premium: false,
  },
  {
    id: "broiler",
    name: "Broiler",
    description: "Full off-the-rails roast with receipts.",
    premium: true,
  },
];

export const MAX_MESSAGE_LENGTH = 400;

export const MODE_COPY: Record<
  Direction,
  Record<ModeId, { description: string }>
> = {
  "parent-to-teen": {
    "full-send": {
      description: "Blunt, unapologetic dad-swagger accountability.",
    },
    landit: {
      description: "Dry, direct, zero-speech authority.",
    },
    lowkey: {
      description: "Chill, understated side-eye.",
    },
    broiler: {
      description: "Full off-the-rails roast with receipts.",
    },
  },
  "teen-to-parent": {
    "full-send": {
      description: "Cuts through the excuses and hands you the blunt truth.",
    },
    landit: {
      description: "Dry, grounded read. No panic, no fluff.",
    },
    lowkey: {
      description: "Chill translation with a little dad side-eye.",
    },
    broiler: {
      description: "Savage dad commentary on the teen meltdown.",
    },
  },
};

export function isModeId(value: unknown): value is ModeId {
  return typeof value === "string" && (MODE_IDS as readonly string[]).includes(value);
}

export function isDirection(value: unknown): value is Direction {
  return typeof value === "string" && (DIRECTION_IDS as readonly string[]).includes(value);
}
