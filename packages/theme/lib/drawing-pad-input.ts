import type { ComponentType } from "react";
import type { NodePath } from "./path.ts";

/** Palette and stroke widths shared by the drawing pad toolbars of all themes. */
export const DRAWING_PAD_COLORS = [
  "#111827",
  "#dc2626",
  "#2563eb",
  "#16a34a",
  "#f59e0b",
] as const;
export const DRAWING_PAD_LINE_WIDTHS = [2, 4, 8] as const;
/** Canvas size of a drawing pad without a background image. */
export const DRAWING_PAD_SIZE = { width: 600, height: 400 } as const;

export type DrawingPadInputProperties = {
  /** Current drawing as an image data URL (the background is merged in). */
  value: string | undefined;
  /** Image URL or data URL to draw over. */
  backgroundImage?: string | undefined;
  id: string;
  path?: NodePath | undefined;
  ariaLabelledBy?: string | undefined;
  ariaDescribedBy?: string | undefined;
  disabled?: boolean | undefined;
  onChange?: ((value?: string) => void) | undefined;
};

export type DrawingPadInputComponent = ComponentType<DrawingPadInputProperties>;
