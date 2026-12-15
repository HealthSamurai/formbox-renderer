import { describe, expect, it } from "vitest";

import { FormStore } from "@formbox/renderer/store/form/form-store.ts";
import en from "@formbox/strings/en";
import { assertQuestionNode } from "@formbox/renderer/store/question/question-store.ts";
import { assertDefined } from "@formbox/renderer/utilities.ts";

import type { QuestionnaireOf } from "@formbox/renderer";

const questionnaire: QuestionnaireOf<"r5"> = {
  resourceType: "Questionnaire",
  status: "active",
  item: [
    {
      linkId: "section",
      type: "group",
      item: [{ linkId: "inner", type: "string", required: true }],
    },
    { linkId: "outer", type: "string", required: true },
  ],
};

function makeForm() {
  const form = new FormStore(
    en,
    "r5",
    "form",
    questionnaire,
    undefined,
    undefined,
  );
  const section = form.scope.lookupNode("section");
  const inner = form.scope.lookupNode("inner");
  const outer = form.scope.lookupNode("outer");
  assertDefined(section);
  assertQuestionNode(inner);
  assertQuestionNode(outer);
  return { form, section, inner, outer };
}

describe("validateNode", () => {
  it("validates only the given node", () => {
    const { form, inner, outer } = makeForm();

    expect(form.validateNode(outer)).toBe(false);
    expect(outer.issues.some((issue) => issue.code === "required")).toBe(true);
    expect(inner.issues).toEqual([]);
    expect(form.isSubmitAttempted).toBe(false);
  });

  it("validates descendants of the given node", () => {
    const { form, section, inner, outer } = makeForm();

    expect(form.validateNode(section)).toBe(false);
    expect(inner.issues.some((issue) => issue.code === "required")).toBe(true);
    expect(outer.issues).toEqual([]);
  });

  it("passes once the node is answered and is cleared by reset", () => {
    const { form, outer } = makeForm();

    expect(form.validateNode(outer)).toBe(false);
    const answer = outer.answers[0];
    assertDefined(answer);
    answer.setValueByUser("value");
    expect(form.validateNode(outer)).toBe(true);

    answer.setValueByUser("");
    form.reset();
    expect(outer.issues).toEqual([]);
  });
});
