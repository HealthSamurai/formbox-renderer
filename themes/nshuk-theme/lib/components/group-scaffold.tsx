import { useStrings, type GroupScaffoldProperties } from "@formbox/theme";
import { Collapsible } from "./collapsible.tsx";
import { HeadingProvider, useReview, useSectionHeading } from "./steps.tsx";

export function GroupScaffold({
  header,
  children,
  signature,
  errors,
  isExpanded,
  onRemove,
  canRemove,
}: GroupScaffoldProperties) {
  const strings = useStrings();
  const review = useReview();
  const section = useSectionHeading();
  return (
    <div
      className={
        errors ? "nhsuk-form-group nhsuk-form-group--error" : "nhsuk-form-group"
      }
      data-group
    >
      <HeadingProvider value={section}>{header}</HeadingProvider>
      {errors}
      <Collapsible isExpanded={isExpanded}>{children}</Collapsible>
      {onRemove && canRemove !== false && !review && !section ? (
        <div className="nhsuk-button-group">
          {signature}
          <button
            type="button"
            onClick={onRemove}
            className="nhsuk-button nhsuk-button--secondary nhsuk-button--small"
          >
            {strings.group.removeSection}
          </button>
        </div>
      ) : (
        signature
      )}
    </div>
  );
}
