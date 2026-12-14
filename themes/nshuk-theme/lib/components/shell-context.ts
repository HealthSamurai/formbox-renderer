import { createContext, type ReactNode } from "react";

export type NhsShellContextValue = {
  /** Grey strip under the Back link, e.g. "Your hospital provides this service". */
  serviceBanner: ReactNode;
};

/** Present when the form is rendered inside NhsShell, which lays it out like the classic NHS renderer. */
export const NhsShellContext = createContext<NhsShellContextValue | undefined>(
  undefined,
);
