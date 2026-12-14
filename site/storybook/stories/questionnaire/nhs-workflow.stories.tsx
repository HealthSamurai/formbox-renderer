import { useEffect, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import Renderer, {
  type QuestionnaireOf,
  type QuestionnaireResponseOf,
} from "@formbox/renderer";
import { NhsShell, theme } from "@formbox/nshuk-theme";

const questionnaire: QuestionnaireOf<"r4"> = {
  resourceType: "Questionnaire",
  id: "nhs-pre-assessment-example",
  url: "https://example.org/fhir/Questionnaire/nhs-pre-assessment-example",
  name: "nhsPreAssessmentExample",
  title: "Pre-assessment \u2014 example",
  status: "draft",
  item: [
    {
      linkId: "intro",
      type: "display",
      text: "We will ask about your health before your appointment. It takes about 5 minutes.",
    },
    {
      linkId: "name",
      type: "string",
      text: "What is your full name?",
      required: true,
    },
    {
      linkId: "dob",
      type: "date",
      text: "What is your date of birth?",
      required: true,
    },
    {
      linkId: "contact",
      type: "choice",
      text: "How would you prefer to be contacted?",
      required: true,
      answerOption: [
        { valueCoding: { code: "phone", display: "Phone" } },
        { valueCoding: { code: "email", display: "Email" } },
        { valueCoding: { code: "letter", display: "Letter" } },
      ],
    },
    {
      linkId: "email",
      type: "string",
      text: "What is your email address?",
      required: true,
      enableWhen: [
        { question: "contact", operator: "=", answerCoding: { code: "email" } },
      ],
    },
    {
      linkId: "phone",
      type: "string",
      text: "What is your phone number?",
      required: true,
      enableWhen: [
        { question: "contact", operator: "=", answerCoding: { code: "phone" } },
      ],
    },
    {
      linkId: "symptoms",
      type: "choice",
      repeats: true,
      text: "Which symptoms have you had in the last 2 weeks?",
      extension: [
        {
          url: "http://hl7.org/fhir/StructureDefinition/questionnaire-itemControl",
          valueCodeableConcept: {
            coding: [
              {
                system: "http://hl7.org/fhir/questionnaire-item-control",
                code: "check-box",
              },
            ],
          },
        },
      ],
      answerOption: [
        { valueCoding: { code: "cough", display: "Cough" } },
        { valueCoding: { code: "fever", display: "Fever" } },
        { valueCoding: { code: "breath", display: "Shortness of breath" } },
        { valueCoding: { code: "none", display: "None of these" } },
      ],
    },
    {
      linkId: "pain",
      type: "integer",
      text: "How bad is your pain today, from 0 to 10?",
      required: true,
      extension: [
        {
          url: "http://hl7.org/fhir/StructureDefinition/minValue",
          valueInteger: 0,
        },
        {
          url: "http://hl7.org/fhir/StructureDefinition/maxValue",
          valueInteger: 10,
        },
      ],
    },
    {
      linkId: "smoker",
      type: "choice",
      text: "Do you smoke?",
      required: true,
      answerOption: [
        { valueCoding: { code: "yes", display: "Yes" } },
        { valueCoding: { code: "no", display: "No" } },
      ],
      item: [
        {
          linkId: "cigarettes",
          type: "integer",
          text: "How many cigarettes do you smoke a day?",
          required: true,
          enableWhen: [
            {
              question: "smoker",
              operator: "=",
              answerCoding: { code: "yes" },
            },
          ],
        },
      ],
    },
    {
      linkId: "allergies",
      type: "text",
      text: "Tell us about any allergies you have",
    },
    {
      linkId: "address",
      type: "group",
      text: "What is your address?",
      item: [
        {
          linkId: "street",
          type: "string",
          text: "Address line 1",
          required: true,
        },
        {
          linkId: "town",
          type: "string",
          text: "Town or city",
          required: true,
        },
        {
          linkId: "postcode",
          type: "string",
          text: "Postcode",
          required: true,
        },
      ],
    },
    {
      linkId: "consent",
      type: "boolean",
      text: "I confirm the information I have given is correct",
      required: true,
    },
  ],
};

const shortQuestionnaire: QuestionnaireOf<"r4"> = {
  resourceType: "Questionnaire",
  id: "nhs-short-example",
  url: "https://example.org/fhir/Questionnaire/nhs-short-example",
  name: "nhsShortExample",
  title: "Short check — example",
  status: "draft",
  item: [
    {
      linkId: "name",
      type: "string",
      text: "What is your full name?",
      required: true,
    },
    {
      linkId: "contact",
      type: "choice",
      text: "How would you prefer to be contacted?",
      required: true,
      answerOption: [
        {
          valueCoding: {
            code: "email",
            display: "Email",
          },
        },
        {
          valueCoding: {
            code: "phone",
            display: "Phone",
          },
        },
        {
          valueCoding: {
            code: "post",
            display: "Post",
          },
        },
      ],
    },
    {
      linkId: "pain",
      type: "integer",
      text: "How bad is your pain today, from 0 to 10?",
      required: true,
      extension: [
        {
          url: "http://hl7.org/fhir/StructureDefinition/minValue",
          valueInteger: 0,
        },
        {
          url: "http://hl7.org/fhir/StructureDefinition/maxValue",
          valueInteger: 10,
        },
      ],
    },
  ],
};

function NhsWorkflowExample({
  source = questionnaire,
}: {
  source?: QuestionnaireOf<"r4">;
}) {
  const [response, setResponse] = useState<QuestionnaireResponseOf<"r4">>();
  const [attempt, setAttempt] = useState(0);
  // Storybook's preview sets a 14px root; NHS sizes are rem-based on the browser default 16px.
  useEffect(() => {
    const root = document.documentElement;
    const previous = root.style.fontSize;
    root.style.fontSize = "16px";
    return () => {
      root.style.fontSize = previous;
    };
  }, []);
  return (
    <NhsShell serviceBanner="Your hospital provides this service">
      {response ? (
        <main className="nhsuk-main-wrapper" id="maincontent">
          <div className="nhsuk-width-container">
            <h1 className="nhsuk-heading-l">Example response submitted</h1>
            <p className="nhsuk-body">
              Demonstration only. Nothing was sent to a server.
            </p>
            <button
              className="nhsuk-button"
              type="button"
              onClick={() => {
                setResponse(undefined);
                setAttempt((value) => value + 1);
              }}
            >
              Start again
            </button>
            <details className="nhsuk-details">
              <summary className="nhsuk-details__summary">
                FHIR QuestionnaireResponse
              </summary>
              <pre>{JSON.stringify(response, undefined, 2)}</pre>
            </details>
          </div>
        </main>
      ) : (
        <Renderer
          key={attempt}
          questionnaire={source}
          fhirVersion="r4"
          theme={theme}
          onSubmit={(submitted) =>
            setResponse({ ...submitted, status: "completed" })
          }
        />
      )}
    </NhsShell>
  );
}

const meta = {
  title: "Examples/NHS question pages",
  component: NhsWorkflowExample,
  globals: { theme: "nshuk" },
  parameters: { layout: "fullscreen" },
} satisfies Meta<typeof NhsWorkflowExample>;

export default meta;
export const QuestionPages: StoryObj<typeof meta> = {};
/** Three questions (text, radios, number with min/max) for quick checks. */
export const Short: StoryObj<typeof meta> = {
  args: { source: shortQuestionnaire },
};
