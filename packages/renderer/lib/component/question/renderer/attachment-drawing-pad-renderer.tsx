import { observer } from "mobx-react-lite";
import type { IQuestionNode } from "../../../types.ts";
import { useTheme } from "../../../ui/theme.tsx";
import { QuestionScaffold } from "../question-scaffold.tsx";
import { AnswerList } from "../../answer/answer-list.tsx";
import { AttachmentDrawingPadControl } from "../control/attachment-drawing-pad-control.tsx";
import { AttachmentControl } from "../fhir/attachment/attachment-control.tsx";

export const AttachmentDrawingPadRenderer = observer(
  function AttachmentDrawingPadRenderer({
    node,
  }: {
    node: IQuestionNode<"attachment">;
  }) {
    const { DrawingPadInput } = useTheme();
    return (
      <QuestionScaffold node={node}>
        <AnswerList
          node={node}
          control={
            DrawingPadInput === undefined
              ? AttachmentControl
              : AttachmentDrawingPadControl
          }
        />
      </QuestionScaffold>
    );
  },
);
