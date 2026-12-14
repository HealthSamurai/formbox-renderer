import type { QuestionScaffoldProperties } from "@formbox/theme";
import { useCallback, useContext, useMemo, useState } from "react";
import { Collapsible } from "./collapsible.tsx";
import { FieldsetContext } from "./fieldset-context.ts";
import { WorkflowHeadingContext } from "./workflow-heading-context.ts";

export function QuestionScaffold({
  linkId,
  header,
  children,
  signature,
  errors,
  isExpanded,
}: QuestionScaffoldProperties) {
  const [fieldsetUsers, setFieldsetUsers] = useState(0);
  const register = useCallback(() => {
    setFieldsetUsers((count) => count + 1);
    return () => setFieldsetUsers((count) => count - 1);
  }, []);
  const [pageHeadings, setPageHeadings] = useState(0);
  const registerPageHeading = useCallback(() => {
    setPageHeadings((count) => count + 1);
    return () => setPageHeadings((count) => count - 1);
  }, []);
  const [nestedErrors, setNestedErrors] = useState(0);
  const registerError = useCallback(() => {
    setNestedErrors((count) => count + 1);
    return () => setNestedErrors((count) => count - 1);
  }, []);
  const { caption } = useContext(WorkflowHeadingContext);
  const isFieldset = fieldsetUsers > 0;
  const context = useMemo(
    () => ({ isFieldset, register, registerPageHeading, registerError }),
    [isFieldset, register, registerPageHeading, registerError],
  );
  const className =
    errors || nestedErrors > 0
      ? "nhsuk-form-group nhsuk-form-group--error"
      : "nhsuk-form-group";
  const content = (
    <>
      {header}
      {errors}
      <Collapsible isExpanded={isExpanded}>{children}</Collapsible>
    </>
  );

  return (
    <FieldsetContext.Provider value={context}>
      <div className={className} data-linkid={linkId}>
        {pageHeadings > 0 && caption && (
          <div className="nhsuk-hint">{caption}</div>
        )}
        {isFieldset ? (
          <fieldset className="nhsuk-fieldset">{content}</fieldset>
        ) : (
          content
        )}
        {signature}
      </div>
    </FieldsetContext.Provider>
  );
}
