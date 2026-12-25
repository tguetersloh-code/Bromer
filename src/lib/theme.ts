import type { ModeId } from "./modes";

export type ModeTheme = {
  solid: string;
  deep: string;
  wash: string;
  ring: string;
  vibe: string;
  blurb: string;
};

export const MODE_THEME: Record<ModeId, ModeTheme> = {
  "full-send": {
    solid: "#1D4ED8",
    deep: "#1E3A8A",
    wash: "#DBEAFE",
    ring: "#93C5FD",
    vibe: "Everyday",
    blurb: "Everyday slang.",
  },
  landit: {
    solid: "#4338CA",
    deep: "#312E81",
    wash: "#E0E7FF",
    ring: "#A5B4FC",
    vibe: "Clean hit",
    blurb: "Zero lecture.",
  },
  lowkey: {
    solid: "#6D28D9",
    deep: "#4C1D95",
    wash: "#EDE9FE",
    ring: "#C4B5FD",
    vibe: "Soft poke",
    blurb: "Light nudge.",
  },
  broiler: {
    solid: "#C2410C",
    deep: "#7C2D12",
    wash: "#FFEDD5",
    ring: "#FDBA74",
    vibe: "Roast",
    blurb: "Full roast.",
  },
};

export const TEEN_TO_PARENT_BLURB: Record<ModeId, string> = {
  "full-send": "Full context.",
  landit: "No panic.",
  lowkey: "Soft landing.",
  broiler: "The real tea.",
};
