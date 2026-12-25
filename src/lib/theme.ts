import type { ModeId } from "./modes";

export type ModeTheme = {
  solid: string;
};

export const MODE_THEME: Record<ModeId, ModeTheme> = {
  "full-send": {
    solid: "#1D4ED8",
  },
  landit: {
    solid: "#4338CA",
  },
  lowkey: {
    solid: "#6D28D9",
  },
  broiler: {
    solid: "#C2410C",
  },
};
