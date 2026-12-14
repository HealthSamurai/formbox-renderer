import { afterEach, describe, expect, it, vi } from "vitest";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Renderer, { type QuestionnaireOf } from "@formbox/renderer";
import { NhsShell, theme } from "@formbox/nshuk-theme";
import { theme as hsTheme } from "@formbox/hs-theme";

// Unlike the spec harness's component tests, these exercise the real theme context.
vi.unmock("@formbox/renderer/ui/theme.tsx");

const questionnaire: QuestionnaireOf<"r5"> = {
  resourceType: "Questionnaire",
  status: "active",
  title: "Patient details",
  item: [
    { linkId: "name", type: "string", text: "Full name", required: true },
    { linkId: "city", type: "string", text: "City", required: true },
  ],
};

afterEach(() => {
  document.title = "";
});

function choice(count: number): QuestionnaireOf<"r5"> {
  return {
    resourceType: "Questionnaire",
    status: "active",
    item: [
      {
        linkId: "choice",
        type: "coding",
        text: "Choose one",
        answerOption: Array.from({ length: count }, (_, index) => ({
          valueCoding: { code: String(index), display: `Option ${index}` },
        })),
      },
    ],
  };
}

function setup(q = questionnaire) {
  const onSubmit = vi.fn();
  const onChange = vi.fn();
  const user = userEvent.setup();
  const view = render(
    <Renderer
      questionnaire={q}
      fhirVersion="r5"
      theme={theme}
      onSubmit={onSubmit}
      onChange={onChange}
    />,
  );
  return { ...view, onSubmit, onChange, user };
}

async function enterName(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByRole("textbox"), "Alex");
  await user.click(screen.getByRole("button", { name: "Continue" }));
}

describe("NHS question-page workflow", () => {
  it("shows one question with a question heading, not Cancel or an early Submit", () => {
    setup();
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { name: /Full name/ })).toBeVisible();
    expect(screen.queryByLabelText(/City/)).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Cancel" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Submit" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "Back" }),
    ).not.toBeInTheDocument();
  });

  it("validates only the current page and refocuses summary on repeated attempts", async () => {
    document.title = "Patient details";
    const { user, onSubmit } = setup();
    await user.click(screen.getByRole("button", { name: "Continue" }));
    const summary = screen.getByRole("alert");
    await waitFor(() => expect(summary).toHaveFocus());
    expect(document.title).toBe("Error: Patient details");
    expect(within(summary).getAllByRole("link")).toHaveLength(1);
    expect(onSubmit).not.toHaveBeenCalled();
    await user.click(within(summary).getByRole("link"));
    await waitFor(() => expect(screen.getByRole("textbox")).toHaveFocus());
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await waitFor(() => expect(summary).toHaveFocus());
    await enterName(user);
    expect(screen.getByRole("heading", { name: /City/ })).toBeVisible();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(document.title).toBe("Patient details");
    expect(screen.getByRole("textbox")).toHaveValue("");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("preserves answers with Back and offers editable review before final Submit", async () => {
    const { user, onSubmit } = setup();
    await enterName(user);
    await user.type(screen.getByRole("textbox"), "Leeds");
    await user.click(screen.getByRole("link", { name: "Back" }));
    expect(screen.getByRole("textbox")).toHaveValue("Alex");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(screen.getByRole("textbox")).toHaveValue("Leeds");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(
      screen.getByRole("heading", { name: "Review your answers" }),
    ).toBeVisible();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByText("Alex")).toBeVisible();
    await user.click(screen.getByRole("link", { name: "Change Full name" }));
    expect(screen.getByRole("textbox")).toHaveValue("Alex");
    await user.clear(screen.getByRole("textbox"));
    await user.type(screen.getByRole("textbox"), "Sam");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(
      screen.getByRole("heading", { name: "Review your answers" }),
    ).toBeVisible();
    expect(screen.getByText("Sam")).toBeVisible();
    expect(screen.getByText("Leeds")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Submit answers" }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit.mock.calls[0][0].item[0].answer[0].valueString).toBe("Sam");
  });

  it("validates edits before returning to review and goes Back to the last question", async () => {
    const { user, onSubmit } = setup();
    await enterName(user);
    await user.type(screen.getByRole("textbox"), "Leeds");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await user.click(screen.getByRole("link", { name: "Back" }));
    expect(screen.getByRole("textbox")).toHaveValue("Leeds");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await user.click(screen.getByRole("link", { name: "Change Full name" }));
    await user.clear(screen.getByRole("textbox"));
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(screen.getByRole("textbox")).toBeVisible();
    expect(
      screen.queryByRole("button", { name: "Submit answers" }),
    ).not.toBeInTheDocument();
    await user.type(screen.getByRole("textbox"), "Sam");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(screen.getByText("Sam")).toBeVisible();
    expect(
      screen.getByRole("button", { name: "Submit answers" }),
    ).toBeVisible();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("shows each question of a plain group on its own numbered page, like the classic renderer", async () => {
    const { user } = setup({
      ...questionnaire,
      item: [
        { linkId: "intro", type: "display", text: "About you" },
        {
          linkId: "address",
          type: "group",
          text: "Address",
          item: questionnaire.item,
        },
      ],
    });
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(screen.getAllByRole("textbox")).toHaveLength(1);
    expect(screen.getByText("Question 1 of 2")).toBeVisible();
    expect(
      screen.getByRole("heading", { level: 1, name: "Full name" }),
    ).toBeVisible();
    expect(screen.queryByText("*")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Continue" }));
    const summary = screen.getByRole("alert");
    expect(within(summary).getByRole("link")).toHaveTextContent(
      "You must answer this question",
    );
    await enterName(user);
    expect(screen.getByText("Question 2 of 2")).toBeVisible();
    await user.type(screen.getByRole("textbox"), "Leeds");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(
      screen.getByRole("heading", { level: 1, name: "Patient details" }),
    ).toBeVisible();
    expect(
      screen.getByRole("heading", { level: 2, name: "Review your answers" }),
    ).toBeVisible();
    expect(screen.getByText("Question 1")).toBeVisible();
    expect(screen.getByText("Question 2")).toBeVisible();
    expect(
      screen.getByRole("button", { name: "Submit answers" }),
    ).toBeVisible();
  });

  it("uses radios for a short choice and a combobox for a long one", () => {
    const view = setup(choice(4));
    expect(screen.getAllByRole("radio")).toHaveLength(4);
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
    const group = screen.getByRole("group", { name: "Choose one" });
    expect(group.tagName).toBe("FIELDSET");
    const legend = group.querySelector("legend");
    expect(legend).toHaveClass("nhsuk-fieldset__legend--xl");
    expect(
      within(legend as HTMLElement).getByRole("heading", { level: 1 }),
    ).toHaveTextContent("Choose one");
    expect(screen.queryByRole("radiogroup")).not.toBeInTheDocument();
    expect(group.querySelector(".nhsuk-radios--small")).toBeNull();
    view.unmount();
    setup(choice(8));
    expect(screen.getByRole("combobox")).toBeVisible();
    expect(screen.queryByRole("radio")).not.toBeInTheDocument();
  });

  it("restores the document title when an invalid form unmounts", async () => {
    document.title = "Questionnaire";
    const view = setup();
    await view.user.click(screen.getByRole("button", { name: "Continue" }));
    expect(document.title).toBe("Error: Questionnaire");
    view.unmount();
    expect(document.title).toBe("Questionnaire");
  });

  it("preserves an explicitly requested dropdown even for a short choice", () => {
    setup({
      resourceType: "Questionnaire",
      status: "active",
      item: [
        {
          linkId: "choice",
          type: "coding",
          text: "Choose one",
          extension: [
            {
              url: "http://hl7.org/fhir/StructureDefinition/questionnaire-itemControl",
              valueCodeableConcept: {
                coding: [
                  {
                    system: "http://hl7.org/fhir/questionnaire-item-control",
                    code: "drop-down",
                  },
                ],
              },
            },
          ],
          answerOption: [
            { valueCoding: { code: "a", display: "A" } },
            { valueCoding: { code: "b", display: "B" } },
          ],
        },
      ],
    });
    expect(screen.getByRole("combobox")).toBeVisible();
    expect(screen.queryByRole("radio")).not.toBeInTheDocument();
  });

  it("skips disabled conditional pages and omits their old answers from review", async () => {
    const { user, onSubmit } = setup({
      resourceType: "Questionnaire",
      status: "active",
      item: [
        { linkId: "include", type: "boolean", text: "Include extra details?" },
        {
          linkId: "extra",
          type: "string",
          text: "Extra details",
          required: true,
          enableWhen: [
            { question: "include", operator: "=", answerBoolean: true },
          ],
        },
        { linkId: "last", type: "string", text: "Final note" },
      ],
    });
    await user.click(screen.getByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await user.type(screen.getByRole("textbox"), "Conditional answer");
    await user.click(screen.getByRole("link", { name: "Back" }));
    await user.click(screen.getByRole("checkbox"));
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(screen.getByRole("heading", { name: "Final note" })).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(screen.queryByText("Conditional answer")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "Change Extra details" }),
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Submit answers" }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(
      onSubmit.mock.calls[0][0].item.some(
        (item: { linkId: string }) => item.linkId === "extra",
      ),
    ).toBe(false);
  });

  it("gives informational pages a heading and Continue without adding them to review", async () => {
    const { user } = setup({
      ...questionnaire,
      item: [
        { linkId: "info", type: "display", text: "Read these instructions." },
        questionnaire.item![0]!,
      ],
    });
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByText("Read these instructions.")).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await user.type(screen.getByRole("textbox"), "Alex");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(
      screen.getByRole("heading", { name: "Review your answers" }),
    ).toBeVisible();
    expect(
      screen.queryByText("Read these instructions."),
    ).not.toBeInTheDocument();
  });

  it.each([undefined, "prior-edit", "sequential"])(
    "keeps the standard form for HS with entryMode %s",
    (valueCode) => {
      const form = valueCode
        ? {
            ...questionnaire,
            extension: [
              {
                url: "http://hl7.org/fhir/uv/sdc/StructureDefinition/sdc-questionnaire-entryMode",
                valueCode,
              },
            ],
          }
        : questionnaire;
      render(
        <Renderer
          questionnaire={form}
          fhirVersion="r5"
          theme={hsTheme}
          onSubmit={vi.fn()}
        />,
      );
      expect(screen.getAllByRole("textbox")).toHaveLength(2);
      expect(screen.getByRole("button", { name: "Submit" })).toBeVisible();
      expect(
        screen.queryByRole("button", { name: "Continue" }),
      ).not.toBeInTheDocument();
    },
  );

  it("does not interpret display mode as a read-only review", () => {
    const view = render(
      <Renderer
        questionnaire={questionnaire}
        fhirVersion="r5"
        theme={theme}
        mode="display"
      />,
    );
    expect(view.container.querySelector(".nhsuk-summary-list")).toBeNull();
    expect(screen.getByRole("textbox")).toBeEnabled();
    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "Example" },
    });
    expect(screen.getByRole("textbox")).toHaveValue("Example");
  });
  it("moves questions nested under an answer to their own pages, like the classic renderer", async () => {
    const { user } = setup({
      resourceType: "Questionnaire",
      status: "active",
      item: [
        {
          linkId: "allergies",
          type: "string",
          text: "Do you have allergies?",
          required: true,
          item: [
            {
              linkId: "details",
              type: "string",
              text: "Describe the reaction",
              required: true,
            },
          ],
        },
      ],
    });
    expect(screen.getAllByRole("textbox")).toHaveLength(1);
    expect(screen.getByText("Question 1 of 2")).toBeVisible();
    await user.type(screen.getByRole("textbox"), "Peanuts");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByText("Question 2 of 2")).toBeVisible();
    expect(
      screen.getByRole("heading", { level: 1, name: "Describe the reaction" }),
    ).toBeVisible();
    expect(screen.queryByText("You must answer this question")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(within(screen.getByRole("alert")).getByRole("link")).toBeVisible();
    await user.type(screen.getByRole("textbox"), "Rash");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(screen.getByText("Question 1")).toBeVisible();
    expect(screen.getByText("Question 2")).toBeVisible();
    expect(screen.getAllByRole("link", { name: /^Change/ })).toHaveLength(2);
  });

  it("lays the journey out like the classic NHS page inside NhsShell", async () => {
    const user = userEvent.setup();
    render(
      <NhsShell serviceBanner="Your hospital provides this service">
        <Renderer
          questionnaire={questionnaire}
          fhirVersion="r5"
          theme={theme}
        />
      </NhsShell>,
    );
    expect(screen.getByRole("banner")).toHaveClass("nhsuk-header");
    expect(
      screen.getByText("Your hospital provides this service"),
    ).toBeVisible();
    expect(screen.getByRole("main")).toHaveAttribute("id", "maincontent");
    await enterName(user);
    const back = screen.getByRole("link", { name: "Back" });
    expect(back).toHaveClass("nhsuk-back-link", "nhsuk-u-font-size-22");
    expect(
      back.compareDocumentPosition(
        screen.getByText("Your hospital provides this service"),
      ) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });
  it("accepts single-digit day and month and rejects impossible dates", async () => {
    const { user, onSubmit } = setup({
      resourceType: "Questionnaire",
      status: "active",
      item: [
        { linkId: "dob", type: "date", text: "Date of birth", required: true },
      ],
    });
    const day = screen.getByLabelText("Day");
    const month = screen.getByLabelText("Month");
    const year = screen.getByLabelText("Year");
    await user.type(day, "31");
    await user.type(month, "2");
    await user.type(year, "1980");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    expect(screen.getByRole("alert")).toBeVisible();
    await user.clear(day);
    await user.type(day, "4");
    expect(month).toHaveValue("2");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    await user.click(screen.getByRole("button", { name: "Submit answers" }));
    expect(onSubmit.mock.calls[0][0].item[0].answer[0].valueDate).toBe(
      "1980-02-04",
    );
  });
  it("styles an out-of-range answer like a required error, message above the input", async () => {
    const { user } = setup({
      resourceType: "Questionnaire",
      status: "active",
      item: [
        {
          linkId: "pain",
          type: "integer",
          text: "Pain from 0 to 10",
          extension: [
            {
              url: "http://hl7.org/fhir/StructureDefinition/minValue",
              valueInteger: 0,
            },
          ],
        },
      ],
    });
    const input = screen.getByRole("spinbutton");
    await user.type(input, "-1");
    await user.click(screen.getByRole("button", { name: "Continue" }));
    const message = document.querySelector(".nhsuk-error-message");
    expect(message).not.toBeNull();
    expect(input.closest(".nhsuk-form-group--error")).not.toBeNull();
    expect(
      message!.compareDocumentPosition(input) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });
  it("shows a single boolean question as a full-text checkbox with the caption above", () => {
    setup({
      resourceType: "Questionnaire",
      status: "active",
      item: [
        {
          linkId: "consent",
          type: "boolean",
          text: "I confirm the information I have given is correct",
          required: true,
        },
      ],
    });
    expect(
      screen.getByRole("checkbox", {
        name: "I confirm the information I have given is correct",
      }),
    ).toBeVisible();
    expect(screen.queryByRole("heading", { level: 1 })).toBeNull();
    expect(screen.getByText("Question 1 of 1")).toBeVisible();
  });
});
