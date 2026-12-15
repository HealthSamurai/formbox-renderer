/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { useStrings, type Strings } from "@formbox/theme";

// NHS/GOV.UK pattern: one question per page, then "Check your answers".
// The form provides the steps; every top-level question or display registers
// itself as a step and renders only while it is current.

type Steps = {
  current: HTMLElement | undefined;
  review: boolean;
  readOnly: boolean;
  register: (element: HTMLElement, validate: () => boolean) => () => void;
  change: (element: HTMLElement) => void;
};

const StepsContext = createContext<Steps | undefined>(undefined);
const NestedContext = createContext(false);

// How a label renders in the NHS patterns: the question on a question page is
// the page h1, a section (group) is its caption, and on "Check your answers"
// questions are summary list keys under h2 section headings.
export type Heading =
  | "question"
  | "section"
  | "summary-key"
  | "summary-section";
const HeadingContext = createContext<Heading | undefined>(undefined);
export const HeadingProvider = HeadingContext.Provider;
export function useHeading() {
  return useContext(HeadingContext);
}

export type Problem = { message: string; step: HTMLElement };

function collectProblems(steps: readonly HTMLElement[]): Problem[] {
  return steps.flatMap((step) =>
    [...step.querySelectorAll(".nhsuk-error-message")].map((message) => ({
      step,
      message:
        (message.querySelector('[aria-hidden="true"]') ?? message)
          .textContent ?? "",
    })),
  );
}

export function focusField(step: HTMLElement) {
  step
    .querySelector<HTMLElement>("input, select, textarea, button, a[href]")
    ?.focus();
}

function byDocumentOrder(a: HTMLElement, b: HTMLElement) {
  return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING
    ? -1
    : 1;
}

// A read-only form (a completed response) only shows "Check your answers".
export function useStepsNavigation(readOnly: boolean) {
  const [elements, setElements] = useState<HTMLElement[]>([]);
  const [current, setCurrent] = useState<HTMLElement | undefined>();
  const [reviewState, setReview] = useState(false);
  const review = reviewState || readOnly;
  const [changing, setChanging] = useState(false);
  const [position, setPosition] = useState(0);
  const [problems, setProblems] = useState<Problem[]>([]);
  // errors render after the store update, so they are read on the next frame
  const report = (steps: readonly HTMLElement[]) => {
    requestAnimationFrame(() => setProblems(collectProblems(steps)));
  };

  const validators = useRef(new Map<HTMLElement, () => boolean>());

  const register = useCallback(
    (element: HTMLElement, validate: () => boolean) => {
      validators.current.set(element, validate);
      setElements((previous) =>
        [...previous, element].toSorted(byDocumentOrder),
      );
      return () => {
        validators.current.delete(element);
        setElements((previous) => previous.filter((item) => item !== element));
      };
    },
    [],
  );

  const change = useCallback((element: HTMLElement) => {
    setProblems([]);
    setCurrent(element);
    setReview(false);
    setChanging(true);
  }, []);

  // a step that disappears (enableWhen) falls back to its last known position
  const found = current ? elements.indexOf(current) : -1;
  const index = found === -1 ? Math.min(position, elements.length - 1) : found;
  const active = elements[index];
  const go = (target: number) => {
    setProblems([]);
    setCurrent(elements[target]);
    setPosition(target);
  };

  const steps = useMemo<Steps>(
    () => ({ current: active, review, readOnly, register, change }),
    [active, review, readOnly, register, change],
  );
  // "Question N of M": display steps are not numbered
  const questions = elements.filter(
    (element) => element.dataset["kind"] !== "display",
  );
  const number = active ? questions.indexOf(active) + 1 : 0;

  const focusTarget = review ? undefined : active;
  const mounted = useRef(false);
  // back on review after a change: the row that was changed, not the top
  const changed = useRef<HTMLElement>(undefined);
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    const row = changed.current;
    changed.current = undefined;
    if (focusTarget) focusField(focusTarget);
    else if (row?.isConnected) {
      row.scrollIntoView({ block: "center" });
      row.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });
    } else window.scrollTo({ top: 0 });
  }, [focusTarget, review]);

  const toReview = () => {
    if (changing) changed.current = active;
    setProblems([]);
    setReview(true);
    setChanging(false);
  };

  return {
    steps,
    review,
    canGoBack: !readOnly && (review || changing || index > 0),
    isDisplay: active?.dataset["kind"] === "display",
    question:
      review || number === 0
        ? undefined
        : { current: number, total: questions.length },
    problems,
    openProblem: (problem: Problem) => {
      if (review) change(problem.step);
      else focusField(problem.step);
    },
    submitted: () => {
      if (review) report(elements);
    },
    back: () => {
      if (review) {
        setReview(false);
        go(elements.length - 1);
      } else if (changing) {
        toReview();
      } else {
        go(index - 1);
      }
    },
    next: () => {
      if (active && validators.current.get(active)?.() === false) {
        report([active]);
        return;
      }
      if (changing || index >= elements.length - 1) {
        toReview();
      } else {
        go(index + 1);
      }
    },
  };
}

export function StepsProvider({
  steps,
  children,
}: {
  steps: Steps;
  children: ReactNode;
}) {
  return (
    <StepsContext.Provider value={steps}>{children}</StepsContext.Provider>
  );
}

// Nested questions are steps of their own: an answer renders its nested items
// into this slot, right after the parent question instead of inside it, so
// hiding the parent does not hide them.
const NestedSlotContext = createContext<HTMLElement | undefined>(undefined);
export const NestedSlotProvider = NestedSlotContext.Provider;
export function useNestedSlot() {
  return useContext(NestedSlotContext);
}

export function NestedStep({ children }: { children: ReactNode }) {
  return (
    <NestedContext.Provider value={true}>{children}</NestedContext.Provider>
  );
}

// group headings: a caption on question pages, an h2 on "Check your answers"
export function useSectionHeading(): Heading | undefined {
  const steps = useContext(StepsContext);
  const nested = useContext(NestedContext);
  if (!steps || nested) return undefined;
  return steps.review ? "summary-section" : "section";
}

export function useReview() {
  return useContext(StepsContext)?.review ?? false;
}

export function useStep(onValidate?: () => boolean) {
  const steps = useContext(StepsContext);
  const nested = useContext(NestedContext);
  const [element, setElement] = useState<HTMLElement>();
  const attach = useCallback((node: HTMLElement | null) => {
    setElement(node ?? undefined);
  }, []);
  const isStep = steps !== undefined && !nested;
  const register = steps?.register;
  const validate = useRef(onValidate);
  useEffect(() => {
    validate.current = onValidate;
  });

  useEffect(
    () =>
      isStep && register && element
        ? register(element, () => validate.current?.() ?? true)
        : undefined,
    [isStep, register, element],
  );

  return {
    attach,
    isStep,
    review: steps?.review ?? false,
    hidden: isStep && !steps.review && element !== steps.current,
    onChange:
      isStep && element && !steps.readOnly
        ? () => steps.change(element)
        : undefined,
  };
}

type ReviewText<P> = (properties: P, strings: Strings) => ReactNode;

// Headerless questions (a boolean's checkbox carries its own label) have no
// summary key; such an input portals its label into the key cell instead.
const ReviewKeyContext = createContext<HTMLElement | undefined>(undefined);
export const ReviewKeyProvider = ReviewKeyContext.Provider;

// In review an input shows its answer as text instead of the control.
export function reviewable<P extends object>(
  Input: ComponentType<P>,
  text: ReviewText<P>,
  key?: (properties: P) => ReactNode,
) {
  return function Reviewable(properties: P) {
    const strings = useStrings();
    const keyCell = useContext(ReviewKeyContext);
    if (!useReview()) return <Input {...properties} />;
    const value = text(properties, strings);
    const empty =
      value === undefined ||
      value === "" ||
      (Array.isArray(value) && value.length === 0);
    return (
      <>
        {key && keyCell && createPortal(key(properties), keyCell)}
        {empty ? strings.steps.notProvided : value}
      </>
    );
  };
}

export function withUnit(
  value: number | undefined,
  unit: string | undefined,
): string | undefined {
  return value === undefined ? undefined : [value, unit].join(" ").trim();
}

export function lines(labels: readonly ReactNode[]) {
  return labels.map((label, index) => (
    <span className="nhsuk-u-display-block" key={index}>
      {label}
    </span>
  ));
}
