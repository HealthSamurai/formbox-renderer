import { styled } from "@linaria/react";
import { useStrings, type RadioButtonListProperties } from "@formbox/theme";
import { LoadingSpinner } from "./loading-spinner.tsx";
import { useFieldsetQuestion } from "./fieldset-context.ts";

export function RadioButtonList({
  options,
  selectedOption,
  orientation = "vertical",
  onChange,
  specifyOtherOption,
  customOptionForm,
  id,
  ariaLabelledBy,
  ariaDescribedBy,
  disabled,
  isLoading,
}: RadioButtonListProperties) {
  const strings = useStrings();
  const inFieldset = useFieldsetQuestion();
  const selectedToken = selectedOption?.token ?? "";
  const makeInputId = (token: string) => `${id}-${token}`;

  const renderOption = (entry: (typeof options)[number]) => {
    const optionId = makeInputId(entry.token);
    return (
      <div key={entry.token} className="nhsuk-radios__item">
        <input
          className="nhsuk-radios__input"
          type="radio"
          name={id}
          id={optionId}
          value={entry.token}
          checked={selectedToken === entry.token}
          disabled={disabled || isLoading || entry.disabled}
          onChange={(event) => onChange(event.target.value)}
          aria-describedby={ariaDescribedBy}
        />
        <Label className="nhsuk-label nhsuk-radios__label" htmlFor={optionId}>
          {entry.label}
        </Label>
      </div>
    );
  };

  return (
    <div
      id={id}
      className={`nhsuk-radios nhsuk-u-width-full ${
        orientation === "horizontal" ? "nhsuk-radios--inline" : ""
      }`}
      role={inFieldset ? undefined : "radiogroup"}
      aria-labelledby={inFieldset ? undefined : ariaLabelledBy}
      aria-describedby={ariaDescribedBy}
      aria-busy={isLoading || undefined}
    >
      {options.map((option) => renderOption(option))}
      {specifyOtherOption && (
        <>
          {options.length > 0 && (
            <div className="nhsuk-radios__divider">
              {strings.selection.dividerOr}
            </div>
          )}
          {renderOption(specifyOtherOption)}
        </>
      )}
      {isLoading && <LoadingSpinner showLabel />}
      {customOptionForm && (
        <div className="nhsuk-u-padding-top-2">{customOptionForm}</div>
      )}
    </div>
  );
}

const Label = styled.label`
  padding-right: 0;

  & > * {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
`;
