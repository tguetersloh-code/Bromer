import type { Direction, ModeId } from "./modes";
import parentToTeen from "@/data/parent-to-teen.json";
import teenToParent from "@/data/teen-to-parent.json";

export type LibraryModeRewrite = {
  text: string;
  cringeScore: number;
  cringeVerdict: string;
};

export type LibraryEntry = {
  id: string;
  direction: Direction;
  category: string;
  input: string;
  keywords: string[];
  tags: string[];
  modes: Record<ModeId, LibraryModeRewrite>;
};

export const PARENT_TO_TEEN_LIBRARY = parentToTeen as LibraryEntry[];
export const TEEN_TO_PARENT_LIBRARY = teenToParent as LibraryEntry[];

export function libraryFor(direction: Direction): LibraryEntry[] {
  return direction === "teen-to-parent" ? TEEN_TO_PARENT_LIBRARY : PARENT_TO_TEEN_LIBRARY;
}
