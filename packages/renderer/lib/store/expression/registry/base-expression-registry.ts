import {
  ExpressionSlotKind,
  IEvaluationCoordinator,
  IExpressionEnvironmentProvider,
  IExpressionRegistry,
  IExpressionSlot,
  IScope,
  IVariable,
  TargetConstraintDefinition,
} from "../../../types.ts";
import type { Element, Expression, OperationOutcomeIssue } from "@formbox/fhir";
import {
  EXT,
  extractExtensionsValues,
  extractExtensionValue,
  findExtensions,
  makeIssue,
} from "../../../utilities.ts";
import { ExpressionSlot, isVariable } from "../slot/expression-slot.ts";
import { ConstraintSlot } from "../slot/constraint-slot.ts";
import {
  findExpressionEvaluator,
  warnExpressionNotApplied,
} from "../slot/expression-evaluators.ts";
import {
  DuplicateVariableNameError,
  ReservedVariableNameError,
} from "../runtime/scope.ts";
import { computed, makeObservable, observable } from "mobx";

export class BaseExpressionRegistry implements IExpressionRegistry {
  private readonly slots = observable.array<IExpressionSlot>([], {
    deep: false,
    name: "BaseExpressionRegistry.slots",
  });

  private readonly constraints = observable.array<ConstraintSlot>([], {
    deep: false,
    name: "BaseExpressionRegistry.constraints",
  });

  readonly registrationIssues = observable.array<OperationOutcomeIssue>([], {
    deep: false,
    name: "BaseExpressionRegistry.registrationIssues",
  });

  constructor(
    private coordinator: IEvaluationCoordinator,
    private scope: IScope,
    private environmentProvider: IExpressionEnvironmentProvider,
    element: Element,
  ) {
    makeObservable(this);

    extractExtensionsValues("Expression", element, EXT.SDC_VARIABLE).forEach(
      (expression) => {
        this.createSlot(expression, "variable");
      },
    );

    const definitions = findExtensions(element, EXT.TARGET_CONSTRAINT).map(
      (extension): TargetConstraintDefinition => ({
        key: extractExtensionValue("id", extension, "key"),
        severity: extractExtensionValue("code", extension, "severity") as
          | "error"
          | "warning",
        human: extractExtensionValue("string", extension, "human"),
        expression: extractExtensionValue(
          "Expression",
          extension,
          "expression",
        ),
        location: extractExtensionValue("string", extension, "location"),
        requirements: extractExtensionValue(
          "markdown",
          extension,
          "requirements",
        ),
      }),
    );

    definitions.forEach((definition) => {
      if (!definition.expression) {
        this.registrationIssues.push(
          makeIssue(
            "invalid",
            `Constraint ${definition.key ? `"${definition.key}"` : "with no key"} is missing an expression.`,
          ),
        );
        return;
      }

      const slot = this.createSlot(definition.expression, "constraint");
      if (slot) {
        this.constraints.push(new ConstraintSlot(definition, slot));
      }
    });
  }

  protected createSlot(
    expression: Expression | undefined,
    kind: ExpressionSlotKind,
  ): IExpressionSlot | undefined {
    if (!expression) return undefined;

    const evaluator = findExpressionEvaluator(kind, expression.language);
    if (!evaluator) {
      // Unknown language: the extension is not applied, as if it were absent.
      warnExpressionNotApplied(kind, expression.language);
      if (expression.name) {
        // Keep the name resolvable so references read an empty value.
        this.registerVariable({ name: expression.name, value: undefined });
      }
      return undefined;
    }

    const slot: IExpressionSlot = new ExpressionSlot(
      this.coordinator,
      this.environmentProvider,
      kind,
      expression,
      evaluator,
    );

    this.slots.push(slot);

    if (isVariable(slot)) {
      this.registerVariable(slot);
    }

    return slot;
  }

  private registerVariable(variable: IVariable): void {
    try {
      this.scope.registerVariable(variable);
    } catch (error) {
      if (
        error instanceof DuplicateVariableNameError ||
        error instanceof ReservedVariableNameError
      )
        this.registrationIssues.push(makeIssue("invalid", error.message));
      else throw error;
    }
  }

  @computed
  get slotsIssues(): OperationOutcomeIssue[] {
    return this.slots
      .map((slot) => slot.error)
      .filter((issue): issue is OperationOutcomeIssue => issue !== undefined);
  }

  @computed
  get constraintsIssues(): OperationOutcomeIssue[] {
    return this.constraints
      .map((constraint) => constraint.issue)
      .filter((issue): issue is OperationOutcomeIssue => issue !== undefined);
  }
}
