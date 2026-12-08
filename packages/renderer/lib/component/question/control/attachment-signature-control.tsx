import { observer } from "mobx-react-lite";
import { useCallback } from "react";
import type { ValueControlProperties } from "../../../types.ts";
import {
  formatDateTimeForDisplay,
  prepareAttachmentFromDataUrl,
  prepareDataUrlFromAttachment,
} from "../../../utilities.ts";
import { useTheme } from "../../../ui/theme.tsx";

export const AttachmentSignatureControl = observer(
  function AttachmentSignatureControl({
    answer,
    path,
    id,
    ariaLabelledBy,
    ariaDescribedBy,
  }: ValueControlProperties<"attachment">) {
    const { SignatureInput } = useTheme();

    const onChange = useCallback(
      (next?: string) => {
        answer.setValueByUser(
          next === undefined ? undefined : prepareAttachmentFromDataUrl(next),
        );
      },
      [answer],
    );

    return (
      <SignatureInput
        id={id}
        path={path}
        value={prepareDataUrlFromAttachment(answer.value)}
        disabled={answer.question.readOnly}
        signedAt={formatDateTimeForDisplay(answer.value?.creation)}
        ariaLabelledBy={ariaLabelledBy}
        ariaDescribedBy={ariaDescribedBy}
        onChange={onChange}
      />
    );
  },
);
