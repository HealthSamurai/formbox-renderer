import type { MultiSelectInputProperties } from "@formbox/theme";
import { CheckboxList } from "./checkbox-list.tsx";

// NHS has no multi-select: several choices are a list of checkboxes.
// ponytail: search (onSearch) is dropped, as in select-input.tsx.
export function MultiSelectInput(properties: MultiSelectInputProperties) {
  return <CheckboxList {...properties} />;
}
