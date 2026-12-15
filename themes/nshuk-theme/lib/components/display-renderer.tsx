import type { DisplayRendererProperties } from "@formbox/theme";
import { useStep } from "./steps.tsx";

export function DisplayRenderer({
  linkId,
  children,
}: DisplayRendererProperties) {
  const { attach, isStep, review, hidden } = useStep();
  return (
    <div
      className="nhsuk-form-group"
      data-linkid={linkId}
      data-step={isStep || undefined}
      data-kind="display"
      hidden={hidden || (isStep && review)}
      ref={attach}
    >
      {children}
    </div>
  );
}
