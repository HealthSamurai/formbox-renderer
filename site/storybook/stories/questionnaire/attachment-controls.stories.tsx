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

const BODY_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
  <rect width="600" height="400" fill="#ffffff"/>
  <g fill="none" stroke="#94a3b8" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
    <g transform="translate(150 0)">
      <circle cx="0" cy="48" r="26"/>
      <path d="M-14 74 V86 M14 74 V86"/>
      <path d="M-14 86 Q-60 90 -64 110 L-82 220 Q-84 232 -74 232 L-56 150 L-48 230 L-52 380 H-14 L0 250 L14 380 H52 L48 230 L56 150 L74 232 Q84 232 82 220 L64 110 Q60 90 14 86 Z"/>
    </g>
    <g transform="translate(450 0)">
      <circle cx="0" cy="48" r="26"/>
      <path d="M-14 74 V86 M14 74 V86"/>
      <path d="M-14 86 Q-60 90 -64 110 L-82 220 Q-84 232 -74 232 L-56 150 L-48 230 L-52 380 H-14 L0 250 L14 380 H52 L48 230 L56 150 L74 232 Q84 232 82 220 L64 110 Q60 90 14 86 Z"/>
      <path d="M0 96 V230"/>
    </g>
  </g>
  <g fill="#94a3b8" font-family="sans-serif" font-size="16" text-anchor="middle">
    <text x="150" y="398">Front</text>
    <text x="450" y="398">Back</text>
  </g>
</svg>`;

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
                data: btoa(BODY_SVG),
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
