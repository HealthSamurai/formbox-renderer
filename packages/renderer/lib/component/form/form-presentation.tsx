import type {
  FormErrorSummaryItem,
  FormProperties,
  FormAnswerItem,
} from "@formbox/theme";
import type { IForm, IPresentableNode, IssueSource } from "../../types.ts";
import { isQuestionNode } from "../../store/question/question-store.ts";
import { isGroupNode } from "../../store/group/group-store.ts";
import { isGroupListStore } from "../../store/group/group-list-store.ts";
import { isDisplayNode } from "../../store/display/display-store.ts";
import { buildId, getIssueMessage, getNodeLabelId } from "../../utilities.ts";
import { ValueDisplay } from "../question/fhir/value-display.tsx";
import { useTheme } from "../../ui/theme.tsx";

function childrenOf(node: IPresentableNode): IPresentableNode[] {
  if (isGroupNode(node) || isGroupListStore(node)) return node.nodes;
  if (isQuestionNode(node))
    return node.answers.flatMap((answer) => answer.nodes);
  return [];
}

/** Build answer values and actionable error targets for question pages. */
export function useFormPresentation(
  store: IForm,
): Pick<FormProperties, "workflow" | "errorSummary"> {
  const { Stack } = useTheme();
  const navigation = store.pageWorkflow;
  if (!navigation) return {};

  const { pages, goToPage, current } = navigation;
  const answerItems: FormAnswerItem[] = [];
  const errorSummary: FormErrorSummaryItem[] = [];
  let questionTotal = 0;
  const questionNumbers = pages.map((page) =>
    isDisplayNode(page) ? undefined : ++questionTotal,
  );

  function addIssues(
    source: IssueSource,
    targetId: string | undefined,
    onNavigate?: (() => void) | undefined,
  ) {
    source.issues.forEach((issue, index) => {
      const message = getIssueMessage(issue);
      if (
        message &&
        (issue.severity === "error" || issue.severity === "fatal")
      ) {
        errorSummary.push({
          key: `${source.token}-${index}`,
          message,
          targetId,
          onNavigate,
        });
      }
    });
  }

  addIssues(
    store,
    store.signatureRequired ? buildId(store.token, "signature") : undefined,
  );

  function visit(
    node: IPresentableNode,
    pageIndex: number,
    page: IPresentableNode = node,
  ) {
    if (node.hidden) return;
    if (node !== page && store.isSeparatePage(node)) return;
    const onNavigate =
      goToPage && pageIndex !== current - 1
        ? () => goToPage(pageIndex)
        : undefined;
    const question = isQuestionNode(node) ? node : undefined;
    const answers = question
      ? question.repeats
        ? question.answers
        : question.answers.slice(0, 1)
      : [];
    const controlId = question
      ? question.isRepeatingWithoutChildren && question.hasOptions
        ? buildId(question.token, "multi-select")
        : answers[0]
          ? buildId(answers[0].token, "control")
          : getNodeLabelId(node)
      : getNodeLabelId(node);
    addIssues(node, controlId, onNavigate);
    answers.forEach((answer) =>
      addIssues(answer, buildId(answer.token, "control"), onNavigate),
    );

    if (question) {
      answerItems.push({
        key: question.token,
        label: question.text ?? question.linkId,
        value:
          answers.length > 0 ? (
            <Stack>
              {answers.map((answer) => (
                <ValueDisplay
                  key={answer.token}
                  type={question.type}
                  value={answer.value}
                />
              ))}
            </Stack>
          ) : (
            <ValueDisplay type={question.type} value={undefined} />
          ),
        onChange: goToPage && (() => goToPage(pageIndex)),
        questionNumber: questionNumbers[pageIndex],
      });
    }
    childrenOf(node).forEach((child) => visit(child, pageIndex, page));
  }

  pages.forEach((node, index) => visit(node, index));

  return {
    errorSummary,
    workflow: {
      current,
      total: navigation.total,
      questionNumber: questionNumbers[current - 1],
      questionTotal,
      headingId:
        navigation.page &&
        (isQuestionNode(navigation.page) ||
          isGroupListStore(navigation.page) ||
          (isGroupNode(navigation.page) && !navigation.page.isHeaderless))
          ? getNodeLabelId(navigation.page)
          : undefined,
      onBack: navigation.onBack,
      onContinue: navigation.onContinue,
      validateCurrentPage: navigation.validateCurrentPage,
      goToPage,
      answerItems,
    },
  };
}
