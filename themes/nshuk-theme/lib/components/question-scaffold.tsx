import { useState } from "react";
import { styled } from "@linaria/react";
import { useStrings, type QuestionScaffoldProperties } from "@formbox/theme";
import { Collapsible } from "./collapsible.tsx";
import {
  HeadingProvider,
  NestedSlotProvider,
  ReviewKeyProvider,
  useStep,
} from "./steps.tsx";

export function QuestionScaffold({
  linkId,
  header,
  children,
  signature,
  errors,
  isExpanded,
  onValidate,
}: QuestionScaffoldProperties) {
  const strings = useStrings();
  const { attach, isStep, review, hidden, onChange } = useStep(onValidate);
  const [keyCell, setKeyCell] = useState<HTMLElement>();
  const [slot, setSlot] = useState<HTMLElement>();
  // ponytail: no read-only parent above a nested question's page (sansara
  // shows it); add it here if the nested question reads badly on its own
  const nested = (
    <NestedSlotProvider value={isStep ? slot : undefined}>
      {children}
    </NestedSlotProvider>
  );

  let content;
  if (review && isStep) {
    content = (
      <List className="nhsuk-summary-list">
        <div
          className={
            onChange
              ? "nhsuk-summary-list__row"
              : "nhsuk-summary-list__row nhsuk-summary-list__row--no-actions"
          }
        >
          <dt
            className="nhsuk-summary-list__key"
            ref={(element) => setKeyCell(element ?? undefined)}
          >
            <HeadingProvider value="summary-key">{header}</HeadingProvider>
          </dt>
          <dd className="nhsuk-summary-list__value">
            {errors}
            <ReviewKeyProvider value={header ? undefined : keyCell}>
              {nested}
            </ReviewKeyProvider>
          </dd>
          {onChange && (
            <dd className="nhsuk-summary-list__actions">
              <a
                className="nhsuk-link"
                href="#"
                onClick={(event) => {
                  event.preventDefault();
                  onChange();
                }}
              >
                {strings.steps.change}
                <span className="nhsuk-u-visually-hidden">
                  {" "}
                  <HeadingProvider value="summary-key">
                    {header}
                  </HeadingProvider>
                </span>
              </a>
            </dd>
          )}
        </div>
      </List>
    );
  } else if (review) {
    content = (
      <>
        {header}
        {errors}
        {nested}
      </>
    );
  } else {
    content = (
      <>
        <HeadingProvider value={isStep ? "question" : undefined}>
          {header}
        </HeadingProvider>
        {errors}
        <Collapsible isExpanded={isExpanded}>{nested}</Collapsible>
        {signature}
      </>
    );
  }

  // the form group is the wrapper itself: NHS drops the margin of a nested
  // form group that is the last of its type, which any extra div would make it
  let className;
  if (!review) {
    className = errors
      ? "nhsuk-form-group nhsuk-form-group--error"
      : "nhsuk-form-group";
  }

  // the wrapper stays the same element across modes, so the step keeps its place
  return (
    <>
      <div
        className={className}
        data-linkid={linkId}
        data-step={isStep || undefined}
        hidden={hidden}
        ref={attach}
      >
        {content}
      </div>
      {isStep && <div ref={(element) => setSlot(element ?? undefined)} />}
    </>
  );
}

// every question is its own list, so the rows must sit flush like one list
const List = styled.dl`
  margin-bottom: 0;
`;
