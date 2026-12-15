import { observer } from "mobx-react-lite";
import type { IQuestionNode } from "../../../types.ts";
import { QuestionScaffold } from "../question-scaffold.tsx";
import { AnswerList } from "../../answer/answer-list.tsx";
import { AttachmentSignatureControl } from "../control/attachment-signature-control.tsx";

export const AttachmentSignatureRenderer = observer(
  function AttachmentSignatureRenderer({
    node,
  }: {
    node: IQuestionNode<"attachment">;
  }) {
    return (
      <QuestionScaffold node={node}>
        <AnswerList node={node} control={AttachmentSignatureControl} />
      </QuestionScaffold>
    );
  },
);
