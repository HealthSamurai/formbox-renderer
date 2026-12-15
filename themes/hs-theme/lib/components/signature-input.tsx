import {
  DrawingCanvas,
  useStrings,
  type SignatureInputProperties,
} from "@formbox/theme";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  cn,
} from "@health-samurai/react-components";
import type { ComponentProps, ReactNode } from "react";
import { useState } from "react";

import { MaximizeIcon, MinimizeIcon, TrashIcon } from "./drawing-pad-icons.tsx";

const SIGNATURE_SIZE = { width: 800, height: 320 } as const;
const SIGNATURE_LINE_WIDTH = 6;

export function SignatureInput({
  id,
  value,
  disabled,
  ariaLabelledBy,
  ariaDescribedBy,
  signedAt,
  onChange,
}: SignatureInputProperties) {
  const strings = useStrings();
  const [isOpen, setIsOpen] = useState(false);
  const canClear = !disabled && value !== undefined;

  const pad = (expanded: boolean) => (
    <div className="relative">
      <DrawingCanvas
        id={expanded ? `${id}-expanded` : id}
        className={cn(
          "block h-auto cursor-crosshair touch-none rounded-md border border-border-primary bg-bg-primary outline-none select-none aria-disabled:cursor-not-allowed",
          expanded
            ? "w-[min(800px,calc(100dvw-4rem))]"
            : "w-[320px] max-w-full",
        )}
        value={value}
        {...SIGNATURE_SIZE}
        lineWidth={SIGNATURE_LINE_WIDTH}
        disabled={disabled}
        aria-labelledby={ariaLabelledBy}
        aria-describedby={ariaDescribedBy}
        onChange={(next) => onChange?.(next)}
      />
      {value === undefined ? (
        <span
          aria-hidden
          className="pointer-events-none absolute inset-x-6 bottom-[30%] border-b border-dashed border-border-primary pb-1 text-sm text-fg-tertiary select-none"
        >
          {strings.signature.placeholder}
        </span>
      ) : undefined}
      {disabled ? undefined : (
        <div className="absolute top-1 right-1 bottom-1 flex flex-col justify-between">
          <ToolButton
            label={
              expanded
                ? strings.signature.collapseAction
                : strings.signature.expandAction
            }
            aria-haspopup={expanded ? undefined : "dialog"}
            onClick={() => setIsOpen(!expanded)}
          >
            {expanded ? <MinimizeIcon /> : <MaximizeIcon />}
          </ToolButton>
          <ToolButton
            label={strings.signature.clearAction}
            className={cn(!canClear && "invisible")}
            aria-hidden={!canClear}
            disabled={!canClear}
            onClick={() => onChange?.()}
          >
            <TrashIcon />
          </ToolButton>
        </div>
      )}
    </div>
  );

  return (
    <div className="inline-flex max-w-full flex-col gap-1">
      <div className={cn(disabled && "opacity-60")}>{pad(false)}</div>
      {value !== undefined && signedAt !== undefined ? (
        <span className="text-sm text-fg-secondary">
          {strings.signature.signedAt.replace("{date}", signedAt)}
        </span>
      ) : undefined}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent
          showCloseButton={false}
          aria-describedby={undefined}
          className="w-auto max-w-[calc(100dvw-2rem)] p-3 sm:max-w-[calc(100dvw-2rem)]"
        >
          <DialogTitle className="sr-only">
            {strings.signature.expandAction}
          </DialogTitle>
          {isOpen ? pad(true) : undefined}
        </DialogContent>
      </Dialog>
    </div>
  );
}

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
      className={cn(
        "inline-flex size-7 items-center justify-center rounded-md bg-bg-primary/80 text-fg-secondary transition-colors hover:bg-bg-hover hover:text-fg-primary focus-visible:outline-2 focus-visible:outline-utility-blue disabled:pointer-events-none [&_svg]:size-4",
        className,
      )}
      {...properties}
    >
      {children}
    </button>
  );
}
