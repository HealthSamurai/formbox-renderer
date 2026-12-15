import type { FooterProperties } from "@formbox/theme";

// rendered inside the form's nhsuk-footer
export function Footer({ linkId, children }: FooterProperties) {
  return <div data-linkid={linkId}>{children}</div>;
}
