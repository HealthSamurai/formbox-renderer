import { createContext, useContext, useLayoutEffect } from "react";

/**
 * Lets a radio list inside a question ask the surrounding scaffold to render
 * as fieldset + legend, so the question text becomes the legend (as in NHS radios).
 */
export type FieldsetContextValue = {
  isFieldset: boolean;
  register: () => () => void;
  /** Called by a legend that is also the page heading, so the caption goes above the fieldset. */
  registerPageHeading: () => () => void;
  /** Called by an error message inside the question (e.g. an answer out of range), so the whole question gets the NHS error style. */
  registerError: () => () => void;
};

export const FieldsetContext = createContext<FieldsetContextValue | undefined>(
  undefined,
);

/** Mark the surrounding question as a fieldset while the calling component is mounted. */
export function useFieldsetQuestion(): boolean {
  const context = useContext(FieldsetContext);
  const register = context?.register;
  useLayoutEffect(() => register?.(), [register]);
  return context !== undefined;
}

/** Mark the surrounding question as having an error while the calling component is mounted. */
export function useQuestionError(active: boolean): void {
  const register = useContext(FieldsetContext)?.registerError;
  useLayoutEffect(
    () => (active ? register?.() : undefined),
    [active, register],
  );
}
