import {
  type ComponentPropsWithoutRef,
  type PointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

const DEFAULT_WIDTH = 300;
const DEFAULT_HEIGHT = 100;
const DEFAULT_COLOR = "#111827";
const DEFAULT_LINE_WIDTH = 3;

export type DrawingCanvasProperties = Omit<
  ComponentPropsWithoutRef<"canvas">,
  "children" | "onChange" | "width" | "height"
> & {
  /** Current drawing as a data URL. It is drawn back onto the canvas, so new strokes extend it. */
  value: string | undefined;
  onChange?: ((value: string | undefined) => void) | undefined;
  disabled?: boolean | undefined;
  /** Drawing resolution. Defaults to the background size, or 300x100 without a background. */
  width?: number | undefined;
  height?: number | undefined;
  /** Image shown under the strokes and merged into the exported PNG. */
  background?: string | undefined;
  color?: string | undefined;
  lineWidth?: number | undefined;
  /** Erase strokes instead of drawing. The background is never erased. */
  eraser?: boolean | undefined;
  className?: string;
};

/**
 * Freehand raster drawing surface. Every finished stroke is exported as a PNG
 * data URL that contains the background and all strokes.
 */
export function DrawingCanvas({
  value,
  onChange,
  disabled,
  width,
  height,
  background,
  color = DEFAULT_COLOR,
  lineWidth = DEFAULT_LINE_WIDTH,
  eraser,
  style,
  ...canvasProperties
}: DrawingCanvasProperties) {
  const canvasReference = useRef<HTMLCanvasElement>(null);
  const drawnReference = useRef<
    { value: string | undefined; width: number; height: number } | undefined
  >(undefined);
  const lastPointReference = useRef<[number, number] | undefined>(undefined);
  const pointerIdReference = useRef<number | undefined>(undefined);
  // True while `value` is being drawn back: a stroke made then would be exported without it.
  const isLoadingValueReference = useRef(false);

  const backgroundImage = useLoadedImage(background);
  const canvasWidth = width ?? backgroundImage?.naturalWidth ?? DEFAULT_WIDTH;
  const canvasHeight =
    height ?? backgroundImage?.naturalHeight ?? DEFAULT_HEIGHT;

  useEffect(() => {
    const canvas = canvasReference.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) {
      return;
    }
    const drawn = drawnReference.current;
    if (
      drawn !== undefined &&
      drawn.value === value &&
      drawn.width === canvas.width &&
      drawn.height === canvas.height
    ) {
      return;
    }

    drawnReference.current = {
      value,
      width: canvas.width,
      height: canvas.height,
    };
    context.clearRect(0, 0, canvas.width, canvas.height);
    isLoadingValueReference.current = value !== undefined;
    if (value === undefined) {
      return;
    }

    let cancelled = false;
    void loadImage(value).then((image) => {
      if (cancelled) {
        return;
      }
      if (image) {
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
      }
      isLoadingValueReference.current = false;
    });
    return () => {
      cancelled = true;
    };
  }, [value, canvasWidth, canvasHeight]);

  const drawSegment = useCallback(
    (from: [number, number], to: [number, number]) => {
      const context = canvasReference.current?.getContext("2d");
      if (!context) {
        return;
      }
      context.globalCompositeOperation = eraser
        ? "destination-out"
        : "source-over";
      context.strokeStyle = color;
      context.lineWidth = eraser ? lineWidth * 4 : lineWidth;
      context.lineCap = "round";
      context.lineJoin = "round";
      context.beginPath();
      context.moveTo(from[0], from[1]);
      context.lineTo(to[0], to[1]);
      context.stroke();
      context.globalCompositeOperation = "source-over";
    },
    [color, eraser, lineWidth],
  );

  const onPointerDown = useCallback(
    (event: PointerEvent<HTMLCanvasElement>) => {
      if (disabled || event.button !== 0 || isLoadingValueReference.current) {
        return;
      }
      const canvas = event.currentTarget;
      canvas.setPointerCapture(event.pointerId);
      pointerIdReference.current = event.pointerId;
      const point = toCanvasPoint(event, canvas);
      lastPointReference.current = point;
      drawSegment(point, point);
    },
    [disabled, drawSegment],
  );

  const onPointerMove = useCallback(
    (event: PointerEvent<HTMLCanvasElement>) => {
      const lastPoint = lastPointReference.current;
      if (
        disabled ||
        !lastPoint ||
        pointerIdReference.current !== event.pointerId
      ) {
        return;
      }
      const point = toCanvasPoint(event, event.currentTarget);
      drawSegment(lastPoint, point);
      lastPointReference.current = point;
    },
    [disabled, drawSegment],
  );

  const onPointerUp = useCallback(
    (event: PointerEvent<HTMLCanvasElement>) => {
      if (pointerIdReference.current !== event.pointerId) {
        return;
      }
      const canvas = event.currentTarget;
      if (canvas.hasPointerCapture(event.pointerId)) {
        canvas.releasePointerCapture(event.pointerId);
      }
      pointerIdReference.current = undefined;
      lastPointReference.current = undefined;

      const next = exportDrawing(canvas, backgroundImage);
      drawnReference.current = {
        value: next,
        width: canvas.width,
        height: canvas.height,
      };
      onChange?.(next);
    },
    [backgroundImage, onChange],
  );

  return (
    <canvas
      {...canvasProperties}
      ref={canvasReference}
      width={canvasWidth}
      height={canvasHeight}
      style={{
        touchAction: "none",
        ...(background
          ? {
              backgroundImage: `url("${background}")`,
              backgroundSize: "100% 100%",
            }
          : undefined),
        ...style,
      }}
      aria-disabled={disabled ? "true" : undefined}
      tabIndex={disabled ? -1 : (canvasProperties.tabIndex ?? 0)}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    />
  );
}

function useLoadedImage(
  source: string | undefined,
): HTMLImageElement | undefined {
  const [loaded, setLoaded] = useState<
    { source: string; image: HTMLImageElement } | undefined
  >();

  useEffect(() => {
    if (source === undefined) {
      return;
    }
    let cancelled = false;
    void loadImage(source, true).then((image) => {
      if (!cancelled && image) {
        setLoaded({ source, image });
      }
    });
    return () => {
      cancelled = true;
    };
  }, [source]);

  return loaded !== undefined && loaded.source === source
    ? loaded.image
    : undefined;
}

/**
 * Loads with CORS so the image can be exported. With `allowTainted`, a server
 * without CORS headers still yields the image (for its size); exporting it
 * then fails and `exportDrawing` falls back to the strokes alone.
 */
async function loadImage(
  source: string,
  allowTainted = false,
): Promise<HTMLImageElement | undefined> {
  const isCrossOrigin = !source.startsWith("data:");
  return (
    (await decodeImage(source, isCrossOrigin)) ??
    (allowTainted && isCrossOrigin
      ? await decodeImage(source, false)
      : undefined)
  );
}

async function decodeImage(
  source: string,
  useCors: boolean,
): Promise<HTMLImageElement | undefined> {
  const image = new Image();
  if (useCors) {
    image.crossOrigin = "anonymous";
  }
  image.src = source;
  try {
    await image.decode();
    return image;
  } catch {
    return;
  }
}

function toCanvasPoint(
  event: PointerEvent<HTMLCanvasElement>,
  canvas: HTMLCanvasElement,
): [number, number] {
  const box = canvas.getBoundingClientRect();
  const scaleX = box.width > 0 ? canvas.width / box.width : 1;
  const scaleY = box.height > 0 ? canvas.height / box.height : 1;
  return [
    (event.clientX - box.left) * scaleX,
    (event.clientY - box.top) * scaleY,
  ];
}

function exportDrawing(
  canvas: HTMLCanvasElement,
  background: HTMLImageElement | undefined,
): string | undefined {
  try {
    if (!background) {
      return canvas.toDataURL("image/png");
    }
    const merged = document.createElement("canvas");
    merged.width = canvas.width;
    merged.height = canvas.height;
    const context = merged.getContext("2d");
    if (!context) {
      return canvas.toDataURL("image/png");
    }
    context.drawImage(background, 0, 0, merged.width, merged.height);
    context.drawImage(canvas, 0, 0);
    return merged.toDataURL("image/png");
  } catch {
    // A cross-origin background without CORS taints the canvas.
    return canvas.toDataURL("image/png");
  }
}
