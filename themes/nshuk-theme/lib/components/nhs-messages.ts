import type { Strings } from "@formbox/theme";

/** Replace the generic minimum-answer validation text with the plain NHS required-answer message. */
export function toNhsMessage(message: string, strings: Strings): string {
  return message === strings.validation.question.minOccursSingle
    ? (strings.validation.question.answerRequired ??
        "You must answer this question")
    : message;
}
