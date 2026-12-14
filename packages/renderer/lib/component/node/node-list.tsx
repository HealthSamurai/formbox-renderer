import { observer } from "mobx-react-lite";
import { Node } from "./node.tsx";
import { IPresentableNode } from "../../types.ts";
import { useTheme } from "../../ui/theme.tsx";

export const NodeList = observer(function NodeList({
  nodes,
}: {
  nodes: IPresentableNode[];
}) {
  const { Stack: ThemedStack } = useTheme();
  // Nested items with a page of their own render only as that page.
  const visibleNodes = nodes.filter(
    (node) =>
      !node.hidden &&
      (!node.form.isSeparatePage(node) ||
        node.form.pageWorkflow?.page === node),
  );

  return visibleNodes.length > 0 ? (
    <ThemedStack>
      {visibleNodes.map((node) => (
        <Node key={node.token} node={node} />
      ))}
    </ThemedStack>
  ) : undefined;
});
