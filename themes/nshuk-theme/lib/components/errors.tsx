import { useStrings, type ErrorsProperties } from "@formbox/theme";
import { toNhsMessage } from "./nhs-messages.ts";
import { useQuestionError } from "./fieldset-context.ts";

export function Errors({ id, messages }: ErrorsProperties) {
  const strings = useStrings();
  useQuestionError(messages.length > 0);

  if (messages.length === 0) return;

  return (
    <div id={id}>
      {messages.map((rawMessage, index) => {
        const message = toNhsMessage(rawMessage, strings);
        return (
          <span className="nhsuk-error-message" key={index}>
            <span className="nhsuk-u-visually-hidden">
              {strings.errors.issueMessage.replace("{message}", message)}
            </span>
            <span aria-hidden="true">{message}</span>
          </span>
        );
      })}
    </div>
  );
}
