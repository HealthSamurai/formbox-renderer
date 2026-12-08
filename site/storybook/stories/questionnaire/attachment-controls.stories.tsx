import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  AIDBOX_ITEM_CONTROL_SYSTEM,
  EXT,
} from "@formbox/renderer/utilities.ts";
import { Renderer } from "../renderer.tsx";

import type { ExtensionOf, QuestionnaireOf } from "@formbox/renderer";

type Extension = ExtensionOf<"r5">;
type Questionnaire = QuestionnaireOf<"r5">;

type PlaygroundArguments = {
  questionnaire: Questionnaire;
};

function aidboxControl(code: "signature" | "drawing-pad"): Extension {
  return {
    url: EXT.ITEM_CONTROL,
    valueCodeableConcept: {
      coding: [{ system: AIDBOX_ITEM_CONTROL_SYSTEM, code }],
    },
  };
}

const painAssessment: Questionnaire = {
  resourceType: "Questionnaire",
  id: "pain-assessment",
  title: "Pain assessment",
  status: "active",
  item: [
    {
      linkId: "patient",
      text: "Patient",
      type: "group",
      item: [
        { linkId: "patient-name", text: "Full name", type: "string" },
        { linkId: "visit-date", text: "Visit date", type: "date" },
      ],
    },
    {
      linkId: "pain",
      text: "Pain",
      type: "group",
      item: [
        {
          linkId: "pain-intensity",
          text: "How strong is the pain right now?",
          type: "coding",
          answerOption: [
            { valueCoding: { code: "none", display: "No pain" } },
            { valueCoding: { code: "mild", display: "Mild" } },
            { valueCoding: { code: "moderate", display: "Moderate" } },
            { valueCoding: { code: "severe", display: "Severe" } },
          ],
        },
        {
          linkId: "pain-map",
          text: "Mark where it hurts",
          type: "attachment",
          extension: [
            aidboxControl("drawing-pad"),
            {
              url: EXT.AIDBOX_BACKGROUND_IMAGE,
              valueAttachment: {
                contentType: "image/svg+xml",
                url: "pain-map-body.svg",
              },
            },
          ],
        },
        {
          linkId: "pain-notes",
          text: "Anything else we should know?",
          type: "text",
        },
      ],
    },
    {
      linkId: "consent",
      text: "Consent",
      type: "group",
      item: [
        {
          linkId: "consent-agree",
          text: "I confirm the information above is correct",
          type: "boolean",
          required: true,
        },
        {
          linkId: "consent-signature",
          text: "Patient signature",
          type: "attachment",
          required: true,
          extension: [aidboxControl("signature")],
        },
      ],
    },
  ],
};

const meta = {
  title: "Questionnaires/Attachment controls",
  parameters: {
    layout: "fullscreen",
  },
  argTypes: {
    questionnaire: {
      control: { type: "object" },
      description: "Input questionnaire",
    },
  },
} satisfies Meta<PlaygroundArguments>;

export default meta;

export const PainAssessment: StoryObj<PlaygroundArguments> = {
  name: "Pain assessment",
  args: { questionnaire: painAssessment },
  render: (arguments_, context) => (
    <Renderer
      fhirVersion="r5"
      questionnaire={arguments_.questionnaire}
      storyId={context.id}
      mode="form"
    />
  ),
};
