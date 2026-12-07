import {
  DRAWING_PAD_COLORS,
  DRAWING_PAD_LINE_WIDTHS,
  DRAWING_PAD_SIZE,
  DrawingCanvas,
  useStrings,
  type DrawingPadInputProperties,
} from "@formbox/theme";
import {
  ActionIcon,
  Button,
  ColorSwatch,
  Group,
  SegmentedControl,
} from "@mantine/core";
import { IconEraser, IconPencil, IconTrash } from "@tabler/icons-react";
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
        <Group gap="xs" role="toolbar" aria-controls={id}>
          <Group gap={4}>
            <ActionIcon
              variant={eraser ? "default" : "filled"}
              aria-label={strings.drawingPad.pen}
              aria-pressed={!eraser}
              onClick={() => setEraser(false)}
            >
              <IconPencil size={16} stroke={1.8} aria-hidden />
            </ActionIcon>
            <ActionIcon
              variant={eraser ? "filled" : "default"}
              aria-label={strings.drawingPad.eraser}
              aria-pressed={eraser}
              onClick={() => setEraser(true)}
            >
              <IconEraser size={16} stroke={1.8} aria-hidden />
            </ActionIcon>
          </Group>
          <Group gap={4} role="group" aria-label={strings.drawingPad.color}>
            {DRAWING_PAD_COLORS.map((option) => (
              <ColorSwatch
                key={option}
                component="button"
                type="button"
                color={option}
                size={22}
                aria-label={option}
                aria-pressed={!eraser && color === option}
                onClick={() => {
                  setColor(option);
                  setEraser(false);
                }}
                style={{
                  cursor: "pointer",
                  outline:
                    !eraser && color === option
                      ? "2px solid var(--mantine-color-blue-filled)"
                      : undefined,
                  outlineOffset: 2,
                }}
              />
            ))}
          </Group>
          <SegmentedControl
            size="xs"
            aria-label={strings.drawingPad.lineWidth}
            value={String(lineWidth)}
            onChange={(next) => setLineWidth(Number(next))}
            data={DRAWING_PAD_LINE_WIDTHS.map((option) => ({
              value: String(option),
              label: String(option),
            }))}
          />
          <Button
            size="xs"
            variant="default"
            leftSection={<IconTrash size={14} stroke={1.8} aria-hidden />}
            disabled={value === undefined}
            onClick={() => onChange?.()}
          >
            {strings.drawingPad.clearAction}
          </Button>
        </Group>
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

const Canvas = styled(DrawingCanvas)`
  display: block;
  width: 100%;
  height: auto;
  border: 1px solid var(--mantine-color-default-border);
  border-radius: var(--mantine-radius-sm);
  background-color: #ffffff;
  cursor: crosshair;

  &:focus-visible {
    outline: 2px solid var(--mantine-primary-color-filled);
    outline-offset: 1px;
  }

  &[aria-disabled="true"] {
    cursor: not-allowed;
    opacity: 0.6;
  }
`;
