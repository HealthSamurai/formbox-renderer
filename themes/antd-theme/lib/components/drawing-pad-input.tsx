import {
  DRAWING_PAD_COLORS,
  DRAWING_PAD_LINE_WIDTHS,
  DRAWING_PAD_SIZE,
  DrawingCanvas,
  useStrings,
  type DrawingPadInputProperties,
} from "@formbox/theme";
import { ClearOutlined, EditOutlined } from "@ant-design/icons";
import { Button, Space } from "antd";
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
          <Space.Compact>
            <Button
              size="small"
              type={eraser ? "default" : "primary"}
              icon={<EditOutlined />}
              aria-pressed={!eraser}
              onClick={() => setEraser(false)}
            >
              {strings.drawingPad.pen}
            </Button>
            <Button
              size="small"
              type={eraser ? "primary" : "default"}
              aria-pressed={eraser}
              onClick={() => setEraser(true)}
            >
              {strings.drawingPad.eraser}
            </Button>
          </Space.Compact>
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
              <Button
                key={option}
                size="small"
                type={lineWidth === option ? "primary" : "default"}
                ghost={lineWidth === option}
                aria-label={String(option)}
                aria-pressed={lineWidth === option}
                onClick={() => setLineWidth(option)}
                icon={
                  <Dot
                    aria-hidden
                    style={{ width: option + 2, height: option + 2 }}
                  />
                }
              />
            ))}
          </Group>
          <Button
            size="small"
            icon={<ClearOutlined />}
            disabled={value === undefined}
            onClick={() => onChange?.()}
          >
            {strings.drawingPad.clearAction}
          </Button>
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
  width: 22px;
  height: 22px;
  padding: 0;
  border-radius: 50%;
  border: 2px solid transparent;
  cursor: pointer;

  &[aria-pressed="true"] {
    box-shadow:
      0 0 0 2px #ffffff,
      0 0 0 4px #1677ff;
  }
`;

const Dot = styled.span`
  display: inline-block;
  border-radius: 50%;
  background: currentColor;
`;

const Canvas = styled(DrawingCanvas)`
  display: block;
  width: 100%;
  height: auto;
  border: 1px solid #d9d9d9;
  border-radius: 6px;
  background-color: #ffffff;
  cursor: crosshair;

  &:focus-visible {
    outline: 2px solid #1677ff;
    outline-offset: 1px;
  }

  &[aria-disabled="true"] {
    cursor: not-allowed;
    opacity: 0.6;
  }
`;
