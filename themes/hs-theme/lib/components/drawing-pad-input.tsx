import {
  DRAWING_PAD_COLORS,
  DRAWING_PAD_LINE_WIDTHS,
  DRAWING_PAD_SIZE,
  DrawingCanvas,
  useStrings,
  type DrawingPadInputProperties,
} from "@formbox/theme";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  cn,
} from "@health-samurai/react-components";
import type { ComponentProps, ReactNode } from "react";
import { useEffect, useRef, useState } from "react";

import {
  EraserIcon,
  MinimizeIcon,
  PaletteIcon,
  PenLineIcon,
  PencilIcon,
  TrashIcon,
} from "./drawing-pad-icons.tsx";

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
  const [isOpen, setIsOpen] = useState(false);
  const [color, setColor] = useState<string>(DRAWING_PAD_COLORS[0]);
  const [lineWidth, setLineWidth] = useState<number>(
    DRAWING_PAD_LINE_WIDTHS[1],
  );
  const [eraser, setEraser] = useState(false);
  const preview = value ?? backgroundImage;
  const canClear = !disabled && value !== undefined;

  return (
    <div
      className={cn(
        "flex w-full max-w-[600px] gap-2 rounded-lg border border-border-primary bg-bg-primary p-2",
        disabled && "opacity-60",
      )}
    >
      {preview === undefined ? (
        <div
          id={disabled ? id : undefined}
          aria-labelledby={ariaLabelledBy}
          aria-describedby={ariaDescribedBy}
          className="aspect-[3/2] min-w-0 flex-1 rounded-md bg-bg-secondary"
        />
      ) : (
        <img
          id={disabled ? id : undefined}
          src={preview}
          alt=""
          aria-labelledby={ariaLabelledBy}
          aria-describedby={ariaDescribedBy}
          className="block h-auto min-w-0 flex-1 rounded-md object-contain select-none"
        />
      )}
      {disabled ? undefined : (
        <div className="flex shrink-0 flex-col items-center gap-1">
          <ToolButton
            id={id}
            label={strings.drawingPad.editAction}
            aria-describedby={ariaDescribedBy}
            aria-haspopup="dialog"
            onClick={() => setIsOpen(true)}
          >
            <PencilIcon />
          </ToolButton>
          <ToolButton
            label={strings.drawingPad.clearAction}
            className={cn("mt-auto", !canClear && "invisible")}
            aria-hidden={!canClear}
            disabled={!canClear}
            onClick={() => onChange?.()}
          >
            <TrashIcon />
          </ToolButton>
        </div>
      )}

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent
          showCloseButton={false}
          aria-describedby={undefined}
          className="flex w-auto max-w-[calc(100dvw-2rem)] gap-3 p-3 sm:max-w-[calc(100dvw-2rem)]"
        >
          <DialogTitle className="sr-only">
            {strings.drawingPad.editAction}
          </DialogTitle>
          <DrawingCanvas
            id={`${id}-canvas`}
            className="block h-auto max-h-[calc(100dvh-6rem)] w-auto max-w-[min(1100px,calc(100dvw-7rem))] cursor-crosshair touch-none rounded-md border border-border-primary bg-bg-primary outline-none select-none"
            value={value}
            background={backgroundImage}
            {...(backgroundImage ? {} : DRAWING_PAD_SIZE)}
            color={color}
            lineWidth={lineWidth}
            eraser={eraser}
            aria-labelledby={ariaLabelledBy}
            aria-describedby={ariaDescribedBy}
            onChange={onChange}
          />
          <div
            role="toolbar"
            aria-orientation="vertical"
            aria-controls={`${id}-canvas`}
            className="flex shrink-0 flex-col items-center gap-1"
          >
            <ToolButton
              label={strings.drawingPad.doneAction}
              onClick={() => setIsOpen(false)}
            >
              <MinimizeIcon />
            </ToolButton>
            <ToolButton
              label={strings.drawingPad.pen}
              aria-pressed={!eraser}
              onClick={() => setEraser(false)}
            >
              <PenLineIcon />
            </ToolButton>
            <ToolButton
              label={strings.drawingPad.eraser}
              aria-pressed={eraser}
              onClick={() => setEraser(true)}
            >
              <EraserIcon />
            </ToolButton>
            <ToolPopover
              label={strings.drawingPad.color}
              icon={
                <span className="relative">
                  <PaletteIcon />
                  <span
                    aria-hidden
                    className="absolute -right-1 -bottom-1 size-2.5 rounded-full ring-2 ring-bg-primary"
                    style={{ backgroundColor: color }}
                  />
                </span>
              }
            >
              {(close) => (
                <div className="flex gap-2">
                  {DRAWING_PAD_COLORS.map((option) => (
                    <button
                      key={option}
                      type="button"
                      aria-label={option}
                      aria-pressed={color === option}
                      onClick={() => {
                        setColor(option);
                        setEraser(false);
                        close();
                      }}
                      className="size-5 rounded-full outline-offset-2 aria-pressed:outline-2"
                      style={{ backgroundColor: option, outlineColor: option }}
                    />
                  ))}
                </div>
              )}
            </ToolPopover>
            <ToolPopover
              label={strings.drawingPad.lineWidth}
              icon={
                <span
                  aria-hidden
                  className="block w-4 rounded-full bg-current"
                  style={{ height: Math.max(2, Math.min(lineWidth, 6)) }}
                />
              }
            >
              {(close) => (
                <div className="flex flex-col">
                  {DRAWING_PAD_LINE_WIDTHS.map((option) => (
                    <button
                      key={option}
                      type="button"
                      aria-label={String(option)}
                      aria-pressed={lineWidth === option}
                      onClick={() => {
                        setLineWidth(option);
                        close();
                      }}
                      className="group flex h-8 items-center px-2"
                    >
                      <span
                        aria-hidden
                        className="block w-14 rounded-full bg-fg-tertiary group-hover:bg-fg-primary group-aria-pressed:bg-fg-primary"
                        style={{ height: option }}
                      />
                    </button>
                  ))}
                </div>
              )}
            </ToolPopover>
            <ToolButton
              label={strings.drawingPad.clearAction}
              className={cn("mt-auto", value === undefined && "invisible")}
              disabled={value === undefined}
              onClick={() => onChange?.()}
            >
              <TrashIcon />
            </ToolButton>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

const toolButtonClass =
  "inline-flex size-8 shrink-0 items-center justify-center rounded-md text-fg-secondary transition-colors hover:bg-bg-hover hover:text-fg-primary focus-visible:outline-2 focus-visible:outline-utility-blue aria-pressed:bg-bg-tertiary aria-pressed:text-fg-primary disabled:pointer-events-none [&_svg]:size-4";

function ToolButton({
  label,
  className,
  children,
  ...properties
}: { label: string; children: ReactNode } & Omit<
  ComponentProps<"button">,
  "aria-label" | "children"
>) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      className={cn(toolButtonClass, className)}
      {...properties}
    >
      {children}
    </button>
  );
}

function ToolPopover({
  label,
  icon,
  children,
}: {
  label: string;
  icon: ReactNode;
  children: (close: () => void) => ReactNode;
}) {
  // Rendered in place rather than in a portal: a modal dialog blocks pointer
  // events outside its own subtree.
  const [isOpen, setIsOpen] = useState(false);
  const containerReference = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }
    const onPointerDown = (event: PointerEvent) => {
      if (!containerReference.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [isOpen]);

  return (
    <div
      ref={containerReference}
      className="relative"
      onKeyDown={(event) => {
        if (isOpen && event.key === "Escape") {
          event.stopPropagation();
          setIsOpen(false);
        }
      }}
    >
      <button
        type="button"
        title={label}
        aria-label={label}
        aria-expanded={isOpen}
        className={cn(toolButtonClass, isOpen && "bg-bg-tertiary")}
        onClick={() => setIsOpen((open) => !open)}
      >
        {icon}
      </button>
      {isOpen ? (
        <div
          role="group"
          aria-label={label}
          className="dropdown-menu-shadow absolute top-0 right-full z-10 mr-2 rounded-md border border-border-primary bg-bg-primary p-3"
        >
          {children(() => setIsOpen(false))}
        </div>
      ) : undefined}
    </div>
  );
}
