import { useEffect, useRef, type FormEvent, type ReactNode } from "react";
import { useStrings, type FormProperties } from "@formbox/theme";
import { styled } from "@linaria/react";
import { StepsProvider, useStepsNavigation } from "./steps.tsx";

export function Form({
  onSubmit,
  readOnly,
  children,
  title,
  description,
  languageSelector,
  errors,
  before,
  after,
  signature,
  pagination,
}: FormProperties) {
  const strings = useStrings();
  const navigation = useStepsNavigation(readOnly === true);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit?.();
  };
  const header =
    title || description ? (
      <header>
        {Boolean(title) && <h1 className="nhsuk-heading-l">{title}</h1>}
        {Boolean(description) && (
          <p className="nhsuk-lede-text">{description}</p>
        )}
      </header>
    ) : undefined;
  // One question per page, then check answers, following the NHS question
  // pages and check answers patterns. Page groups are flattened like any other
  // group: pagination.allPages carries every page, so the steps run across them.
  return (
    <Page title={title} footer={after}>
      {(navigation.canGoBack || languageSelector) && (
        <TopRow>
          {navigation.canGoBack && (
            <a
              href="#"
              className="nhsuk-back-link"
              onClick={(event) => {
                event.preventDefault();
                navigation.back();
              }}
            >
              {strings.steps.back}
            </a>
          )}
          {languageSelector && <LanguageSlot>{languageSelector}</LanguageSlot>}
        </TopRow>
      )}
      <main className="nhsuk-main-wrapper nhsuk-main-wrapper--s">
        <StepForm
          noValidate
          data-steps
          onSubmit={(event) => {
            handleSubmit(event);
            navigation.submitted();
          }}
        >
          <div className="nhsuk-grid-row">
            <div className="nhsuk-grid-column-two-thirds">
              {navigation.problems.length > 0 && (
                <ErrorSummary title={strings.steps.problem}>
                  {navigation.problems.map((problem, index) => (
                    <li key={index}>
                      <a
                        href="#"
                        onClick={(event) => {
                          event.preventDefault();
                          navigation.openProblem(problem);
                        }}
                      >
                        {problem.message}
                      </a>
                    </li>
                  ))}
                </ErrorSummary>
              )}
              {readOnly ? (
                header
              ) : navigation.review ? (
                <h1 className="nhsuk-heading-l">{strings.steps.review}</h1>
              ) : (
                navigation.isDisplay && header
              )}
              {errors}
              {before}
              {navigation.question && (
                <span className="nhsuk-caption-m">
                  {strings.steps.question
                    .replace("{current}", String(navigation.question.current))
                    .replace("{total}", String(navigation.question.total))}
                </span>
              )}
              <StepsProvider steps={navigation.steps}>
                {pagination?.allPages ?? children}
              </StepsProvider>
              {readOnly ? undefined : navigation.review ? (
                <>
                  {signature}
                  <ActionButton
                    variant="primary"
                    type="submit"
                    disabled={!onSubmit}
                  >
                    {strings.steps.send}
                  </ActionButton>
                </>
              ) : (
                <>
                  <ActionButton variant="primary" onClick={navigation.next}>
                    {strings.steps.continue}
                  </ActionButton>
                </>
              )}
            </div>
          </div>
        </StepForm>
      </main>
    </Page>
  );
}

// NHS page shell: header with the service name, the page on the grey body
// background, and the questionnaire's footer items in the footer.
function Page({
  title,
  footer,
  children,
}: {
  title: string | undefined;
  footer: ReactNode;
  children: ReactNode;
}) {
  return (
    <Root>
      <header className="nhsuk-header" role="banner">
        <div className="nhsuk-header__container nhsuk-width-container">
          <div className="nhsuk-header__service">
            <NhsLogo />
            {Boolean(title) && (
              <span className="nhsuk-header__service-name">{title}</span>
            )}
          </div>
        </div>
      </header>
      <div className="nhsuk-width-container">{children}</div>
      <PageFooter className="nhsuk-footer" role="contentinfo">
        <div className="nhsuk-width-container">
          <div className="nhsuk-footer__meta">{footer}</div>
        </div>
      </PageFooter>
    </Root>
  );
}

// the logo as nhsuk-frontend's header template draws it
function NhsLogo() {
  return (
    <svg
      className="nhsuk-header__logo"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 200 80"
      height="40"
      width="100"
      focusable="false"
      role="img"
      aria-label="NHS"
    >
      <title>NHS</title>
      <path
        fill="currentcolor"
        d="M200 0v80H0V0h200Zm-27.5 5.5c-14.5 0-29 5-29 22 0 10.2 7.7 13.5 14.7 16.3l.7.3c5.4 2 10.1 3.9 10.1 8.4 0 6.5-8.5 7.5-14 7.5s-12.5-1.5-16-3.5L135 70c5.5 2 13.5 3.5 20 3.5 15.5 0 32-4.5 32-22.5 0-19.5-25.5-16.5-25.5-25.5 0-5.5 5.5-6.5 12.5-6.5a35 35 0 0 1 14.5 3l4-13.5c-4.5-2-12-3-20-3Zm-131 2h-22l-14 65H22l9-45h.5l13.5 45h21.5l14-65H64l-9 45h-.5l-13-45Zm63 0h-18l-13 65h17l6-28H117l-5.5 28H129l13.5-65H125L119.5 32h-20l5-24.5Z"
      />
    </svg>
  );
}

// footer items arrive as an element even when there are none
const PageFooter = styled.footer`
  &:not(:has(.nhsuk-footer__meta > *)) {
    display: none;
  }
`;

const Root = styled.div`
  min-height: 100%;
  background-color: var(--nhsuk-body-background-colour);
`;

function ErrorSummary({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const reference = useRef<HTMLDivElement>(null);
  useEffect(() => {
    reference.current?.focus();
  }, [children]);
  return (
    <div className="nhsuk-error-summary" tabIndex={-1} ref={reference}>
      <div role="alert">
        <h2 className="nhsuk-error-summary__title">{title}</h2>
        <div className="nhsuk-error-summary__body">
          <ul className="nhsuk-list nhsuk-error-summary__list">{children}</ul>
        </div>
      </div>
    </div>
  );
}

// group headers are only shown while one of their steps is
const StepForm = styled.form`
  & [data-group]:not(:has([data-step]:not([hidden]))) {
    display: none;
  }
`;

function ActionButton({
  variant,
  type = "button",
  onClick,
  disabled,
  children,
}: {
  variant: "primary" | "secondary";
  type?: "button" | "submit" | undefined;
  onClick?: (() => void) | undefined;
  disabled?: boolean | undefined;
  children: string;
}) {
  const className =
    variant === "primary"
      ? "nhsuk-button"
      : "nhsuk-button nhsuk-button--secondary";
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={className}
    >
      {children}
    </button>
  );
}

const TopRow = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: calc(var(--nhsuk-spacing-1) + var(--nhsuk-spacing-2));
  flex-wrap: wrap;
`;

const LanguageSlot = styled.div`
  flex: 0 0 auto;
  min-width: 0;
  margin-left: auto;
`;
