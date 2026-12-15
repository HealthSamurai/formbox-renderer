import type { Meta, StoryObj } from "@storybook/react-vite";
import {
  AIDBOX_ITEM_CONTROL_SYSTEM,
  EXT,
} from "@formbox/renderer/utilities.ts";
import { buildQuestionnaire } from "../helpers.tsx";
import { Renderer } from "../renderer.tsx";

import type { ExtensionOf, QuestionnaireItemOf } from "@formbox/renderer";
type Extension = ExtensionOf<"r5">;
type QuestionnaireItem = QuestionnaireItemOf<"r5">;

type AttachmentArguments = {
  readOnly: boolean;
  repeats: boolean;
  backgroundImage: boolean;
};

const BACKGROUND_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="360" viewBox="0 0 600 360">
  <rect width="600" height="360" fill="#f8fafc"/>
  <g fill="none" stroke="#94a3b8" stroke-width="3">
    <circle cx="300" cy="60" r="36"/>
    <path d="M300 96 V220 M220 130 H380 M300 220 L240 330 M300 220 L360 330"/>
  </g>
</svg>`;

const BACKGROUND_IMAGE: Extension = {
  url: EXT.AIDBOX_BACKGROUND_IMAGE,
  valueAttachment: {
    contentType: "image/svg+xml",
    data: btoa(BACKGROUND_SVG),
  },
};

function buildAttachmentItem(
  code: "signature" | "drawing-pad",
  arguments_: AttachmentArguments,
): QuestionnaireItem {
  const extension: Extension[] = [
    {
      url: EXT.ITEM_CONTROL,
      valueCodeableConcept: {
        coding: [{ system: AIDBOX_ITEM_CONTROL_SYSTEM, code }],
      },
    },
  ];
  if (code === "drawing-pad" && arguments_.backgroundImage) {
    extension.push(BACKGROUND_IMAGE);
  }

  return {
    linkId: code,
    text: code === "signature" ? "Patient signature" : "Mark the pain area",
    type: "attachment",
    readOnly: arguments_.readOnly,
    repeats: arguments_.repeats,
    extension,
  };
}

const meta: Meta<AttachmentArguments> = {
  title: "Renderers/Attachment",
  parameters: {
    layout: "padded",
    docs: {
      description: {
        component:
          "Attachment questions drawn by hand: the Aidbox `signature` and `drawing-pad` item controls. Answers are stored as PNG `valueAttachment`.",
      },
    },
  },
  argTypes: {
    readOnly: { name: "Read-only", control: { type: "boolean" } },
    repeats: { name: "Repeats", control: { type: "boolean" } },
  },
  args: {
    readOnly: false,
    repeats: false,
    backgroundImage: true,
  },
};

export default meta;

export const SignatureRenderer: StoryObj<AttachmentArguments> = {
  name: "Signature",
  render: (arguments_, context) => (
    <Renderer
      fhirVersion="r5"
      questionnaire={buildQuestionnaire(
        buildAttachmentItem("signature", arguments_),
      )}
      storyId={context.id}
      mode="node"
    />
  ),
};

export const DrawingPadRenderer: StoryObj<AttachmentArguments> = {
  name: "Drawing pad",
  argTypes: {
    backgroundImage: {
      name: "Background image",
      control: { type: "boolean" },
    },
  },
  render: (arguments_, context) => (
    <Renderer
      fhirVersion="r5"
      questionnaire={buildQuestionnaire(
        buildAttachmentItem("drawing-pad", arguments_),
      )}
      storyId={context.id}
      mode="node"
    />
  ),
};
