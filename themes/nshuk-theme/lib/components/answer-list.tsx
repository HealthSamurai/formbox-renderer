import { styled } from "@linaria/react";
import { useStrings, type AnswerListProperties } from "@formbox/theme";
import { useReview } from "./steps.tsx";

export function AnswerList({ children, onAdd, canAdd }: AnswerListProperties) {
  const strings = useStrings();
  const review = useReview();
  return (
    <Container>
      {children}
      {onAdd && canAdd !== false && !review && (
        <div className="nhsuk-button-group">
          <button
            type="button"
            onClick={onAdd}
            className="nhsuk-button nhsuk-button--secondary nhsuk-button--small"
          >
            {strings.selection.addAnother}
          </button>
        </div>
      )}
    </Container>
  );
}

const Container = styled.div`
  display: flex;
  flex-direction: column;
  gap: var(--nhsuk-spacing-2);
`;
