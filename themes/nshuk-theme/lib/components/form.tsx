import {
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from "react";
import {
  useStrings,
  type FormProperties,
  type FormWorkflow,
  type Strings,
} from "@formbox/theme";
import { styled } from "@linaria/react";
import { WorkflowHeadingContext } from "./workflow-heading-context.ts";
import { toNhsMessage } from "./nhs-messages.ts";
import { NhsShellContext } from "./shell-context.ts";

function getQuestionProgress(
  workflow: FormWorkflow | undefined,
  strings: Strings,
): string | undefined {
  return workflow && workflow.questionNumber !== undefined
    ? (strings.form.questionProgress ?? "Question {current} of {total}")
        .replace("{current}", String(workflow.questionNumber))
        .replace("{total}", String(workflow.questionTotal))
    : undefined;
}

export function Form(properties: FormProperties) {
  const strings = useStrings();
  const headingId = properties.workflow?.headingId;
  const caption = getQuestionProgress(properties.workflow, strings);
  const heading = useMemo(() => ({ headingId, caption }), [headingId, caption]);
  return (
    <WorkflowHeadingContext.Provider value={heading}>
      <FormContent key={properties.id} {...properties} />
    </WorkflowHeadingContext.Provider>
  );
}

function FormContent({
  onSubmit,
  children,
  title,
  description,
  languageSelector,
  errors,
  before,
  after,
  signature,
  pagination,
  workflow,
  errorSummary,
  validationAttempt,
}: FormProperties) {
  const strings = useStrings();
  const shell = useContext(NhsShellContext);
  const summaryReference = useRef<HTMLDivElement>(null);
  const reviewHeadingId = useId();
  const fallbackHeadingId = useId();
  const summaryHeadingId = useId();
  const hasErrors = Boolean(errorSummary?.length);
  const hasWorkflow = Boolean(workflow);
  const currentPage = workflow?.current;
  const [step, setStep] = useState<"answering" | "review" | "editing">(
    "answering",
  );
  const isReview = step === "review";
  const headingId = isReview
    ? reviewHeadingId
    : (workflow?.headingId ?? fallbackHeadingId);

  useEffect(() => {
    if (hasWorkflow && headingId)
      document.querySelector<HTMLElement>(`#${CSS.escape(headingId)}`)?.focus();
  }, [hasWorkflow, currentPage, isReview, headingId]);

  useEffect(() => {
    if (hasErrors && validationAttempt) summaryReference.current?.focus();
  }, [validationAttempt, hasErrors]);

  useEffect(() => {
    if (!hasErrors) return;
    const originalTitle = document.title;
    const errorTitle = originalTitle.startsWith("Error: ")
      ? originalTitle
      : `Error: ${originalTitle}`;
    document.title = errorTitle;
    return () => {
      if (document.title === errorTitle) document.title = originalTitle;
    };
  }, [hasErrors]);

  const summary = hasErrors && (
    <div
      className="nhsuk-error-summary"
      ref={summaryReference}
      tabIndex={-1}
      role="alert"
      aria-labelledby={summaryHeadingId}
    >
      <h2 className="nhsuk-error-summary__title" id={summaryHeadingId}>
        {strings.errors.summaryTitle ?? "There is a problem"}
      </h2>
      <div className="nhsuk-error-summary__body">
        <ul className="nhsuk-list nhsuk-error-summary__list">
          {errorSummary?.map((error) => (
            <li key={error.key}>
              {error.targetId || error.onNavigate ? (
                <a
                  href={error.targetId ? `#${error.targetId}` : "#"}
                  onClick={(event) => {
                    event.preventDefault();
                    error.onNavigate?.();
                    if (error.onNavigate) {
                      setStep("editing");
                    }
                    // Let the new page commit and focus its heading before
                    // moving focus to the linked control on that page.
                    globalThis.setTimeout(() => {
                      if (!error.targetId) return;
                      const target = document.querySelector<HTMLElement>(
                        `#${CSS.escape(error.targetId)}`,
                      );
                      if (!target) return;
                      const control = target.matches(
                        "input, select, textarea, button, a[href], [tabindex]",
                      )
                        ? target
                        : target.querySelector<HTMLElement>(
                            "input:not(:disabled), select:not(:disabled), textarea:not(:disabled), button:not(:disabled), a[href], [tabindex]",
                          );
                      (control ?? target).focus();
                    }, 0);
                  }}
                >
                  {toNhsMessage(error.message, strings)}
                </a>
              ) : (
                toNhsMessage(error.message, strings)
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!workflow || isReview) {
      onSubmit?.();
      return;
    }
    if (step === "editing" || workflow.current >= workflow.total) {
      if (!workflow.validateCurrentPage()) return;
      setStep("review");
    } else {
      workflow.onContinue();
    }
  };
  const actions = (
    <>
      {signature}
      <ActionButton variant="primary" type="submit" disabled={!onSubmit}>
        {strings.form.submit}
      </ActionButton>
    </>
  );
  // With a heading, the question itself shows the caption above its h1 (classic layout).
  const questionProgress = workflow?.headingId
    ? undefined
    : getQuestionProgress(workflow, strings);
  const needsFallbackHeading = Boolean(
    workflow && !isReview && !workflow.headingId,
  );
  const header = workflow ? (
    questionProgress || needsFallbackHeading ? (
      <header>
        {questionProgress && (
          <div className="nhsuk-hint">{questionProgress}</div>
        )}
        {needsFallbackHeading && (
          <h1
            id={fallbackHeadingId}
            tabIndex={-1}
            className="nhsuk-heading-l nhsuk-u-margin-bottom-1"
          >
            {title ?? "Questionnaire"}
          </h1>
        )}
      </header>
    ) : undefined
  ) : title || description ? (
    <header>
      {Boolean(title) && (
        <h1
          id={fallbackHeadingId}
          tabIndex={-1}
          className="nhsuk-heading-l nhsuk-u-margin-bottom-1"
        >
          {title}
        </h1>
      )}
      {Boolean(description) && (
        <span className="nhsuk-caption-l">{description}</span>
      )}
    </header>
  ) : undefined;
  const top =
    header || languageSelector ? (
      <TopRow>
        {header && <HeaderSlot>{header}</HeaderSlot>}
        {languageSelector && <LanguageSlot>{languageSelector}</LanguageSlot>}
      </TopRow>
    ) : undefined;

  const review =
    workflow && isReview ? (
      <>
        <h1 className="nhsuk-heading-l" id={reviewHeadingId} tabIndex={-1}>
          {title ?? strings.form.review ?? "Review your answers"}
        </h1>
        {Boolean(title) && (
          <h2 className="nhsuk-heading-s">
            {strings.form.review ?? "Review your answers"}
          </h2>
        )}
        <dl className="nhsuk-summary-list">
          {workflow.answerItems.map((item) => (
            <div className="nhsuk-summary-list__row" key={item.key}>
              <dt className="nhsuk-summary-list__key">
                {item.questionNumber !== undefined && (
                  <span className="nhsuk-caption-m nhsuk-u-margin-bottom-1">
                    {(
                      strings.form.questionNumber ?? "Question {number}"
                    ).replace("{number}", String(item.questionNumber))}
                  </span>
                )}
                {item.label}
              </dt>
              <dd className="nhsuk-summary-list__value">{item.value}</dd>
              {item.onChange && (
                <dd className="nhsuk-summary-list__actions">
                  <a
                    href="#"
                    onClick={(event) => {
                      event.preventDefault();
                      item.onChange?.();
                      setStep("editing");
                    }}
                  >
                    {strings.form.change ?? "Change"}{" "}
                    <span className="nhsuk-u-visually-hidden">
                      {item.label}
                    </span>
                  </a>
                </dd>
              )}
            </div>
          ))}
        </dl>
        {signature}
      </>
    ) : undefined;

  if (workflow) {
    const backLink = (isReview || workflow.onBack) && (
      <a
        href="#"
        className={
          shell ? "nhsuk-back-link nhsuk-u-font-size-22" : "nhsuk-back-link"
        }
        onClick={(event) => {
          event.preventDefault();
          if (isReview) {
            workflow.goToPage?.(Math.max(0, workflow.total - 1));
          } else {
            workflow.onBack?.();
          }
          setStep("answering");
        }}
      >
        {strings.form.back ?? "Back"}
      </a>
    );
    const body = (
      <>
        {summary}
        {top}
        {errors}
        {before}
        {isReview ? review : children}
        {after}
      </>
    );
    const button = (
      <ActionButton
        variant="primary"
        type="submit"
        disabled={isReview && !onSubmit}
      >
        {isReview
          ? (strings.form.submitAnswers ?? strings.form.submit)
          : (strings.form.continue ?? "Continue")}
      </ActionButton>
    );

    if (shell) {
      return (
        <form onSubmit={handleSubmit} noValidate>
          {backLink && (
            <div className="nhsuk-width-container">
              <div className="nhsuk-u-padding-bottom-4">{backLink}</div>
            </div>
          )}
          {Boolean(shell.serviceBanner) && (
            <ServiceBanner className="nhsuk-u-padding-top-2 nhsuk-u-padding-bottom-2">
              <div className="nhsuk-width-container">{shell.serviceBanner}</div>
            </ServiceBanner>
          )}
          <main
            className="nhsuk-main-wrapper nhsuk-u-padding-bottom-0"
            id="maincontent"
          >
            <div className="nhsuk-width-container">
              <div className="nhsuk-grid-row">
                <div className="nhsuk-grid-column-two-thirds">{body}</div>
              </div>
              <div className="nhsuk-grid-row nhsuk-u-padding-top-5 nhsuk-u-padding-bottom-5">
                <div className="nhsuk-grid-column-full">
                  <ShellButton>{button}</ShellButton>
                </div>
              </div>
            </div>
          </main>
        </form>
      );
    }

    return (
      <form onSubmit={handleSubmit} noValidate>
        {backLink}
        {body}
        <div className="nhsuk-button-group">{button}</div>
      </form>
    );
  }

  if (pagination) {
    const paginationItems = getPaginationItems(
      pagination.current,
      pagination.total,
    );
    const previousPage = Math.max(1, pagination.current - 1);
    const nextPage = Math.min(pagination.total, pagination.current + 1);

    const goToPage = (page: number) => {
      if (page === pagination.current) {
        return;
      }

      const steps = Math.abs(page - pagination.current);
      const move =
        page < pagination.current ? pagination.onPrev : pagination.onNext;

      for (let index = 0; index < steps; index += 1) {
        move();
      }
    };

    return (
      <form onSubmit={handleSubmit}>
        {top}
        {summary}
        {Boolean(errors) && <Slot>{errors}</Slot>}
        {Boolean(before) && <Slot>{before}</Slot>}
        {children}
        <nav
          className="nhsuk-pagination nhsuk-pagination--numbered"
          role="navigation"
          aria-label={strings.pagination.navigation}
        >
          {pagination.disabledPrev ? undefined : (
            <a
              href="#"
              className="nhsuk-pagination__previous"
              rel="prev"
              aria-label={strings.pagination.previousTargetPage.replace(
                "{page}",
                String(previousPage),
              )}
              onClick={(event) => {
                event.preventDefault();
                pagination.onPrev();
              }}
            >
              <ArrowLeftIcon />
              <span className="nhsuk-pagination__title">
                {strings.pagination.previous}
              </span>
            </a>
          )}

          <ul className="nhsuk-pagination__list">
            {paginationItems.map((item, index) => {
              if (item.type === "ellipsis") {
                return (
                  <li
                    key={`ellipsis-${index}`}
                    className="nhsuk-pagination__item nhsuk-pagination__item--ellipsis"
                  >
                    {"\u22EF"}
                  </li>
                );
              }

              const itemClassName = item.current
                ? "nhsuk-pagination__item nhsuk-pagination__item--current"
                : "nhsuk-pagination__item";

              return (
                <li key={item.page} className={itemClassName}>
                  <a
                    className="nhsuk-pagination__link"
                    href="#"
                    aria-label={strings.pagination.pageLabel.replace(
                      "{page}",
                      String(item.page),
                    )}
                    aria-current={item.current ? "page" : undefined}
                    onClick={(event) => {
                      event.preventDefault();
                      goToPage(item.page);
                    }}
                  >
                    {item.page}
                  </a>
                </li>
              );
            })}
          </ul>

          {pagination.disabledNext ? undefined : (
            <a
              href="#"
              className="nhsuk-pagination__next"
              rel="next"
              aria-label={strings.pagination.nextTargetPage.replace(
                "{page}",
                String(nextPage),
              )}
              onClick={(event) => {
                event.preventDefault();
                pagination.onNext();
              }}
            >
              <span className="nhsuk-pagination__title">
                {strings.pagination.next}
              </span>
              <ArrowRightIcon />
            </a>
          )}
        </nav>
        <div className="nhsuk-button-group">{actions}</div>
        {Boolean(after) && <Slot>{after}</Slot>}
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit}>
      {top}
      {summary}
      {errors}
      {before}
      {children}
      {after}
      <div className="nhsuk-button-group">{actions}</div>
    </form>
  );
}

type PaginationItem =
  | { type: "page"; page: number; current: boolean }
  | { type: "ellipsis" };

function getPaginationItems(current: number, total: number): PaginationItem[] {
  const pageSet = new Set<number>([1, total]);

  for (const offset of [-2, -1, 0, 1, 2]) {
    const page = current + offset;
    if (page >= 1 && page <= total) {
      pageSet.add(page);
    }
  }

  const pages = [...pageSet].toSorted((a, b) => a - b);
  const items: PaginationItem[] = [];

  pages.forEach((page, index) => {
    const previousPage = pages[index - 1];
    if (previousPage != undefined && page - previousPage > 1) {
      items.push({ type: "ellipsis" });
    }

    items.push({ type: "page", page, current: page === current });
  });

  return items;
}

function ArrowLeftIcon() {
  return (
    <svg
      className="nhsuk-icon nhsuk-icon--arrow-left"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width="16"
      height="16"
      focusable="false"
      aria-hidden="true"
    >
      <path d="M10.7 6.3c.4.4.4 1 0 1.4L7.4 11H19a1 1 0 0 1 0 2H7.4l3.3 3.3c.4.4.4 1 0 1.4a1 1 0 0 1-1.4 0l-5-5A1 1 0 0 1 4 12c0-.3.1-.5.3-.7l5-5a1 1 0 0 1 1.4 0Z" />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg
      className="nhsuk-icon nhsuk-icon--arrow-right"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width="16"
      height="16"
      focusable="false"
      aria-hidden="true"
    >
      <path d="m14.7 6.3 5 5c.2.2.3.4.3.7 0 .3-.1.5-.3.7l-5 5a1 1 0 0 1-1.4-1.4l3.3-3.3H5a1 1 0 0 1 0-2h11.6l-3.3-3.3a1 1 0 1 1 1.4-1.4Z" />
    </svg>
  );
}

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

const HeaderSlot = styled.div`
  flex: 1 1 20rem;
  min-width: 0;
`;

const LanguageSlot = styled.div`
  flex: 0 0 auto;
  min-width: 0;
  margin-left: auto;
`;

const Slot = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--nhsuk-spacing-3);

  &:empty {
    display: none;
  }
`;

const ServiceBanner = styled.div`
  color: var(--nhsuk-text-colour);
  background-color: var(--nhsuk-template-background-colour);
  box-shadow: 0 1px 2px var(--nhsuk-grey-3-colour);
  font-size: 16px;
  line-height: 1.5;
  font-weight: 400;
`;

const ShellButton = styled.div`
  & .nhsuk-button {
    margin-bottom: 0;
  }
`;
