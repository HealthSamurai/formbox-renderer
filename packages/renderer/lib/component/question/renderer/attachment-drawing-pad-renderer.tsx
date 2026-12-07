import { observer } from "mobx-react-lite";
import type { IQuestionNode } from "../../../types.ts";
import { QuestionScaffold } from "../question-scaffold.tsx";
import { AnswerList } from "../../answer/answer-list.tsx";
import { AttachmentDrawingPadControl } from "../control/attachment-drawing-pad-control.tsx";

export const AttachmentDrawingPadRenderer = observer(
  function AttachmentDrawingPadRenderer({
    node,
  }: {
    node: IQuestionNode<"attachment">;
  }) {
    return (
      <QuestionScaffold node={node}>
        <AnswerList node={node} control={AttachmentDrawingPadControl} />
      </QuestionScaffold>
    );
  },
);
