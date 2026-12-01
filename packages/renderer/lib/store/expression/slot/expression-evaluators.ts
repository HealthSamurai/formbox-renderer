import fhirpath from "fhirpath";
import type { Model } from "fhirpath";
import type {
  ExpressionEnvironment,
  ExpressionSlotKind,
} from "../../../types.ts";

export type ExpressionEvaluator = (input: {
  expression: string;
  environment: ExpressionEnvironment;
  model: Model;
}) => unknown;

type EvaluatorKind = ExpressionSlotKind | "*";

const evaluateFhirpath: ExpressionEvaluator = ({
  expression,
  environment,
  model,
}) => fhirpath.evaluate(environment.context, expression, environment, model);

// Dispatch table keyed by [slot kind, expression language]; "*" matches any kind.
// A missing entry means the renderer does not apply the expression: the slot is
// not created and its consumer keeps the static behaviour. For example,
// application/x-fhir-query is resolved by the host during population.
const EVALUATORS: ReadonlyArray<
  readonly [EvaluatorKind, string, ExpressionEvaluator]
> = [["*", "text/fhirpath", evaluateFhirpath]];

const reportedSkips = new Set<string>();

export function warnExpressionNotApplied(
  kind: ExpressionSlotKind,
  language: string | undefined,
): void {
  const key = `${kind}|${language ?? ""}`;
  if (reportedSkips.has(key)) return;
  reportedSkips.add(key);
  console.warn(
    `[Formbox] ${kind} expression with language "${language ?? "<missing>"}" is not applied by the renderer.`,
  );
}

export function findExpressionEvaluator(
  kind: ExpressionSlotKind,
  language: string | undefined,
): ExpressionEvaluator | undefined {
  if (language === undefined) return undefined;

  return (EVALUATORS.find(
    ([entryKind, entryLanguage]) =>
      entryKind === kind && entryLanguage === language,
  ) ??
    EVALUATORS.find(
      ([entryKind, entryLanguage]) =>
        entryKind === "*" && entryLanguage === language,
    ))?.[2];
}
