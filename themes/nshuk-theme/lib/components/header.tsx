import type { HeaderProperties } from "@formbox/theme";

export function Header({ linkId, children }: HeaderProperties) {
  return (
    <div className="nhsuk-inset-text" data-linkid={linkId}>
      {children}
    </div>
  );
}
