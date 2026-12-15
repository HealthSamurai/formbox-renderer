import { useStrings, type TabContainerProperties } from "@formbox/theme";
import { HeadingProvider, useSectionHeading } from "./steps.tsx";

export function TabContainer({
  header,
  items,
  value,
  onChange,
  errors,
  linkId,
}: TabContainerProperties) {
  const strings = useStrings();
  const section = useSectionHeading();

  if (items.length === 0) {
    return (
      <div className="nhsuk-form-group">
        <div className="nhsuk-hint">{strings.tab.empty}</div>
      </div>
    );
  }

  // one question per page: tabs flatten into their groups like any other
  if (section) {
    return (
      <div data-linkid={linkId} data-group>
        <HeadingProvider value={section}>{header}</HeadingProvider>
        {errors}
        {items.map((item) => (
          <div key={item.token} data-group>
            <HeadingProvider value={section}>{item.label}</HeadingProvider>
            {item.content}
          </div>
        ))}
      </div>
    );
  }

  const clampedIndex = Math.min(
    Math.max(value, 0),
    Math.max(items.length - 1, 0),
  );

  return (
    <div data-linkid={linkId}>
      {header}
      {errors}
      <div className="nhsuk-tabs">
        <ul className="nhsuk-tabs__list">
          {items.map((item, index) => {
            const selected = index === clampedIndex;
            const listItemClassName = selected
              ? "nhsuk-tabs__list-item nhsuk-tabs__list-item--selected"
              : "nhsuk-tabs__list-item";

            return (
              <li key={item.token} className={listItemClassName}>
                <a
                  id={item.buttonId}
                  className="nhsuk-tabs__tab"
                  href={`#${item.panelId}`}
                  onClick={(event) => {
                    event.preventDefault();
                    onChange(index);
                  }}
                >
                  {item.label}
                </a>
              </li>
            );
          })}
        </ul>
        {items.map((item, index) => {
          const selected = index === clampedIndex;
          const panelClassName = selected
            ? "nhsuk-tabs__panel"
            : "nhsuk-tabs__panel nhsuk-tabs__panel--hidden";

          return (
            <div
              key={item.token}
              className={panelClassName}
              id={item.panelId}
              aria-labelledby={item.buttonId}
            >
              {item.content}
            </div>
          );
        })}
      </div>
    </div>
  );
}
