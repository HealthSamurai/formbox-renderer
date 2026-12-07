import {
  DRAWING_PAD_COLORS,
  DRAWING_PAD_LINE_WIDTHS,
  DRAWING_PAD_SIZE,
  DrawingCanvas,
  useStrings,
  type DrawingPadInputProperties,
} from "@formbox/theme";
import { Button, cn } from "@health-samurai/react-components";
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
    <div className="flex w-full max-w-[600px] flex-col gap-2">
      {disabled ? undefined : (
        <div
          role="toolbar"
          aria-controls={id}
          className="flex flex-wrap items-center gap-2"
        >
          <Button
            type="button"
            size="small"
            variant={eraser ? "secondary" : "primary"}
            aria-pressed={!eraser}
            onClick={() => setEraser(false)}
          >
            {strings.drawingPad.pen}
          </Button>
          <Button
            type="button"
            size="small"
            variant={eraser ? "primary" : "secondary"}
            aria-pressed={eraser}
            onClick={() => setEraser(true)}
          >
            {strings.drawingPad.eraser}
          </Button>
          <div
            role="group"
            aria-label={strings.drawingPad.color}
            className="flex items-center gap-1"
          >
            {DRAWING_PAD_COLORS.map((option) => (
              <button
                key={option}
                type="button"
                aria-label={option}
                aria-pressed={!eraser && color === option}
                onClick={() => {
                  setColor(option);
                  setEraser(false);
                }}
                className={cn(
                  "size-6 rounded-full border-2 border-transparent",
                  !eraser && color === option && "border-border-primary-hover",
                )}
                style={{ backgroundColor: option }}
              />
            ))}
          </div>
          <div
            role="group"
            aria-label={strings.drawingPad.lineWidth}
            className="flex items-center gap-1"
          >
            {DRAWING_PAD_LINE_WIDTHS.map((option) => (
              <button
                key={option}
                type="button"
                aria-label={String(option)}
                aria-pressed={lineWidth === option}
                onClick={() => setLineWidth(option)}
                className={cn(
                  "flex size-8 items-center justify-center rounded-md border border-border-primary",
                  lineWidth === option && "bg-bg-secondary",
                )}
              >
                <span
                  aria-hidden
                  className="rounded-full bg-fg-primary"
                  style={{ width: option + 2, height: option + 2 }}
                />
              </button>
            ))}
          </div>
          <Button
            type="button"
            size="small"
            variant="secondary"
            disabled={value === undefined}
            onClick={() => onChange?.()}
          >
            {strings.drawingPad.clearAction}
          </Button>
        </div>
      )}
      <DrawingCanvas
        id={id}
        className="block h-auto w-full cursor-crosshair rounded-md border border-border-primary bg-bg-primary outline-none aria-disabled:cursor-not-allowed aria-disabled:opacity-60"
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
    </div>
  );
}
