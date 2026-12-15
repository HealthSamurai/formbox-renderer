import { useStrings, type GroupListProperties } from "@formbox/theme";
import { Children } from "react";
import { interpose } from "../utilities.ts";
import { HeadingProvider, useSectionHeading } from "./steps.tsx";

export function GroupList({
  linkId,
  header,
  children,
  onAdd,
  canAdd,
}: GroupListProperties) {
  const strings = useStrings();
  const section = useSectionHeading();
  return (
    <div data-linkid={linkId} data-group>
      <HeadingProvider value={section}>{header}</HeadingProvider>
      {interpose(
        Children.toArray(children),
        <hr className="nhsuk-section-break--m nhsuk-section-break--visible" />,
      )}
      {/* steps flatten a repeating group like any other: one instance, as
            in sansara; tables and grids are not supported there either */}
      {onAdd && canAdd !== false && !section && (
        <div className="nhsuk-button-group nhsuk-u-margin-top-4">
          <button
            type="button"
            onClick={onAdd}
            className="nhsuk-button nhsuk-button--secondary nhsuk-button--small"
          >
            {strings.group.addSection}
          </button>
        </div>
      )}
    </div>
  );
}
