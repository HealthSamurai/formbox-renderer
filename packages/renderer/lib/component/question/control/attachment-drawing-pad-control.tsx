import { observer } from "mobx-react-lite";
import { useCallback } from "react";
import type { ValueControlProperties } from "../../../types.ts";
import {
  getBackgroundImage,
  prepareAttachmentFromDataUrl,
  prepareDataUrlFromAttachment,
  assertDefined,
} from "../../../utilities.ts";
import { useTheme } from "../../../ui/theme.tsx";

export const AttachmentDrawingPadControl = observer(
  function AttachmentDrawingPadControl({
    answer,
    path,
    id,
    ariaLabelledBy,
    ariaDescribedBy,
  }: ValueControlProperties<"attachment">) {
    const { DrawingPadInput } = useTheme();
    assertDefined(
      DrawingPadInput,
      "The theme does not provide a DrawingPadInput component.",
    );

    const onChange = useCallback(
      (next?: string) => {
        answer.setValueByUser(
          next === undefined ? undefined : prepareAttachmentFromDataUrl(next),
        );
      },
      [answer],
    );

    return (
      <DrawingPadInput
        id={id}
        path={path}
        value={prepareDataUrlFromAttachment(answer.value)}
        backgroundImage={getBackgroundImage(answer.question.template)}
        disabled={answer.question.readOnly}
        ariaLabelledBy={ariaLabelledBy}
        ariaDescribedBy={ariaDescribedBy}
        onChange={onChange}
      />
    );
  },
);
