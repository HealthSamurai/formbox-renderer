import { createContext } from "react";

export type WorkflowHeading = {
  /** Id of the label that serves as the page heading. */
  headingId: string | undefined;
  /** "Question N of M" shown above the page heading, as in the classic renderer. */
  caption: string | undefined;
};

/** The current question label that also serves as the page heading. */
export const WorkflowHeadingContext = createContext<WorkflowHeading>({
  headingId: undefined,
  caption: undefined,
});
