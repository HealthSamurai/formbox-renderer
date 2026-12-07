import { beforeAll, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";

import type {
  QuestionnaireOf,
  QuestionnaireResponseOf,
} from "@formbox/renderer";
import { Form } from "@formbox/renderer/component/form/form.tsx";
import { FormStore } from "@formbox/renderer/store/form/form-store.ts";
import { assertQuestionNode } from "@formbox/renderer/store/question/question-store.ts";
import {
  AIDBOX_ITEM_CONTROL_SYSTEM,
  EXT,
  ITEM_CONTROL_SYSTEM,
  getItemControlCode,
  prepareAttachmentFromDataUrl,
  prepareDataUrlFromAttachment,
} from "@formbox/renderer/utilities.ts";
import en from "@formbox/strings/en";

type Questionnaire = QuestionnaireOf<"r5">;
type QuestionnaireItem = NonNullable<Questionnaire["item"]>[number];
type QuestionnaireResponse = QuestionnaireResponseOf<"r5">;

// jsdom has no 2D context; the canvas draws nothing, which these tests do not need.
beforeAll(() => {
  // eslint-disable-next-line unicorn/no-null -- the DOM API returns null for an unavailable context
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
});

const IMAGE_DATA = "aW1hZ2UtYnl0ZXM=";
const BACKGROUND_DATA = "YmFja2dyb3VuZA==";

function itemControl(system: string, code: string) {
  return {
    url: EXT.ITEM_CONTROL,
    valueCodeableConcept: { coding: [{ system, code }] },
  };
}

function attachmentItem(
  code: string,
  extra: Partial<QuestionnaireItem> = {},
): QuestionnaireItem {
  return {
    linkId: "drawing",
    text: "Drawing",
    type: "attachment",
    extension: [itemControl(AIDBOX_ITEM_CONTROL_SYSTEM, code)],
    ...extra,
  };
}

function makeForm(
  item: QuestionnaireItem,
  response?: QuestionnaireResponse,
): FormStore {
  return new FormStore(
    en,
    "r5",
    "form",
    { resourceType: "Questionnaire", status: "active", item: [item] },
    response,
    undefined,
  );
}

function responseWithImage(): QuestionnaireResponse {
  return {
    resourceType: "QuestionnaireResponse",
    status: "in-progress",
    questionnaire: "Questionnaire/drawing",
    item: [
      {
        linkId: "drawing",
        answer: [
          {
            valueAttachment: { contentType: "image/png", data: IMAGE_DATA },
          },
        ],
      },
    ],
  };
}

describe("Aidbox item controls", () => {
  it("reads signature and drawing-pad only from the Aidbox system", () => {
    expect(getItemControlCode(attachmentItem("drawing-pad") as never)).toBe(
      "drawing-pad",
    );
    expect(getItemControlCode(attachmentItem("signature") as never)).toBe(
      "signature",
    );
    expect(
      getItemControlCode({
        linkId: "x",
        type: "attachment",
        extension: [itemControl(ITEM_CONTROL_SYSTEM, "signature")],
      } as never),
    ).toBeUndefined();
    expect(getItemControlCode(attachmentItem("slider") as never)).toBe(
      undefined,
    );
  });

  it("exposes the control on attachment question nodes", () => {
    const form = makeForm(attachmentItem("drawing-pad"));
    const node = form.scope.lookupNode("drawing");
    assertQuestionNode(node);
    expect(node.control).toBe("drawing-pad");
  });
});

describe("attachment data URL conversion", () => {
  it("round-trips an inline attachment", () => {
    const attachment = prepareAttachmentFromDataUrl(
      `data:image/png;base64,${IMAGE_DATA}`,
    );
    expect(attachment).toMatchObject({
      contentType: "image/png",
      data: IMAGE_DATA,
    });
    expect(attachment?.creation).toEqual(expect.any(String));
    expect(prepareDataUrlFromAttachment(attachment)).toBe(
      `data:image/png;base64,${IMAGE_DATA}`,
    );
  });

  it("falls back to the attachment url and rejects non-data URLs", () => {
    expect(
      prepareDataUrlFromAttachment({ url: "https://example.com/a.png" }),
    ).toBe("https://example.com/a.png");
    expect(prepareAttachmentFromDataUrl("https://example.com/a.png")).toBe(
      undefined,
    );
  });
});

describe("drawing-pad control", () => {
  it("renders a drawing canvas with its toolbar instead of a file input", () => {
    const { container } = render(
      <Form store={makeForm(attachmentItem("drawing-pad"))} />,
    );

    expect(container.querySelector("canvas")).toBeInstanceOf(HTMLCanvasElement);
    expect(container.querySelector('input[type="file"]')).toBeNull();
    expect(screen.getByRole("button", { name: "Pen" })).toBeInstanceOf(
      HTMLButtonElement,
    );
    expect(screen.getByRole("button", { name: "Eraser" })).toBeInstanceOf(
      HTMLButtonElement,
    );
  });

  it("draws over the background image extension", () => {
    const item = attachmentItem("drawing-pad", {
      extension: [
        itemControl(AIDBOX_ITEM_CONTROL_SYSTEM, "drawing-pad"),
        {
          url: EXT.AIDBOX_BACKGROUND_IMAGE,
          valueAttachment: { contentType: "image/png", data: BACKGROUND_DATA },
        },
      ],
    });
    const { container } = render(<Form store={makeForm(item)} />);

    const canvas = container.querySelector("canvas");
    expect(canvas?.style.backgroundImage).toContain(
      `data:image/png;base64,${BACKGROUND_DATA}`,
    );
  });

  it("clears the stored drawing", async () => {
    const form = makeForm(attachmentItem("drawing-pad"), responseWithImage());
    render(<Form store={form} />);

    await userEvent.click(
      screen.getByRole("button", { name: "Clear drawing" }),
    );

    const node = form.scope.lookupNode("drawing");
    assertQuestionNode(node);
    expect(node.answers[0]?.value).toBeUndefined();
  });

  it("hides the toolbar when the question is read-only", () => {
    render(
      <Form
        store={makeForm(attachmentItem("drawing-pad", { readOnly: true }))}
      />,
    );
    expect(screen.queryByRole("toolbar")).toBeNull();
  });
});

describe("signature control", () => {
  it("renders the signature input for an attachment question", () => {
    render(<Form store={makeForm(attachmentItem("signature"))} />);
    expect(screen.getByRole("button", { name: "Sign" })).toBeInstanceOf(
      HTMLButtonElement,
    );
  });

  it("shows an existing attachment as signed and keeps it in the response", () => {
    const form = makeForm(attachmentItem("signature"), responseWithImage());
    render(<Form store={form} />);

    expect(screen.getByRole("button", { name: "Signed" })).toBeInstanceOf(
      HTMLButtonElement,
    );
    expect(form.response.item?.[0]?.answer?.[0]?.valueAttachment).toEqual({
      contentType: "image/png",
      data: IMAGE_DATA,
    });
    expect(form.response.extension).toBeUndefined();
  });
});
