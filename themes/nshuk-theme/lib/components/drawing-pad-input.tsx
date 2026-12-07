import {
  DRAWING_PAD_COLORS,
  DRAWING_PAD_LINE_WIDTHS,
  DRAWING_PAD_SIZE,
  DrawingCanvas,
  useStrings,
  type DrawingPadInputProperties,
} from "@formbox/theme";
import { styled } from "@linaria/react";
import { useState } from "react";

export function DrawingPadInput({
  id,
  value,
  backgroundImage,
  disabled,
  ariaLabelledBy,
  ariaDescribedBy,
  onChange,
}: DrawingPadInputProperties) {
  const strings = useStrings();
  const [color, setColor] = useState<string>(DRAWING_PAD_COLORS[0]);
  const [lineWidth, setLineWidth] = useState<number>(
    DRAWING_PAD_LINE_WIDTHS[0],
  );
  const [eraser, setEraser] = useState(false);

  return (
    <Wrapper>
      {disabled ? undefined : (
        <Toolbar role="toolbar" aria-controls={id}>
          <button
            type="button"
            className={`nhsuk-button nhsuk-button--small nhsuk-u-margin-bottom-0 ${eraser ? "nhsuk-button--secondary" : ""}`}
            aria-pressed={!eraser}
            onClick={() => setEraser(false)}
          >
            {strings.drawingPad.pen}
          </button>
          <button
            type="button"
            className={`nhsuk-button nhsuk-button--small nhsuk-u-margin-bottom-0 ${eraser ? "" : "nhsuk-button--secondary"}`}
            aria-pressed={eraser}
            onClick={() => setEraser(true)}
          >
            {strings.drawingPad.eraser}
          </button>
          <Group role="group" aria-label={strings.drawingPad.color}>
            {DRAWING_PAD_COLORS.map((option) => (
              <Swatch
                key={option}
                type="button"
                aria-label={option}
                aria-pressed={!eraser && color === option}
                onClick={() => {
                  setColor(option);
                  setEraser(false);
                }}
                style={{ backgroundColor: option }}
              />
            ))}
          </Group>
          <Group role="group" aria-label={strings.drawingPad.lineWidth}>
            {DRAWING_PAD_LINE_WIDTHS.map((option) => (
              <WidthOption
                key={option}
                type="button"
                aria-label={String(option)}
                aria-pressed={lineWidth === option}
                onClick={() => setLineWidth(option)}
              >
                <span
                  aria-hidden
                  style={{ width: option + 2, height: option + 2 }}
                />
              </WidthOption>
            ))}
          </Group>
          <button
            type="button"
            className="nhsuk-button nhsuk-button--secondary nhsuk-button--small nhsuk-u-margin-bottom-0"
            disabled={value === undefined}
            onClick={() => onChange?.()}
          >
            {strings.drawingPad.clearAction}
          </button>
        </Toolbar>
      )}
      <Canvas
        id={id}
        value={value}
        background={backgroundImage}
        {...(backgroundImage ? {} : DRAWING_PAD_SIZE)}
        color={color}
        lineWidth={lineWidth}
        eraser={eraser}
        disabled={disabled}
        aria-labelledby={ariaLabelledBy}
        aria-describedby={ariaDescribedBy}
        onChange={onChange}
      />
    </Wrapper>
  );
}

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  max-width: 600px;
`;

const Toolbar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
`;

const Group = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
`;

const Swatch = styled.button`
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 3px solid transparent;
  cursor: pointer;

  &[aria-pressed="true"] {
    border-color: #212b32;
  }
`;

const WidthOption = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border: 1px solid #aeb7bd;
  border-radius: 4px;
  background: #ffffff;
  cursor: pointer;

  &[aria-pressed="true"] {
    background: #e8edee;
    border-color: #212b32;
  }

  & > span {
    border-radius: 50%;
    background: #212b32;
  }
`;

const Canvas = styled(DrawingCanvas)`
  display: block;
  width: 100%;
  height: auto;
  border: 2px solid #4c6272;
  background-color: #ffffff;
  cursor: crosshair;

  &:focus-visible {
    outline: 4px solid #ffeb3b;
  }

  &[aria-disabled="true"] {
    cursor: not-allowed;
    opacity: 0.6;
  }
`;
