import type { SelectInputProperties } from "@formbox/theme";
import { RadioButtonList } from "./radio-button-list.tsx";

// NHS has no combobox: a choice is a list of radios.
// ponytail: search (onSearch) is dropped, so a valueset that only returns
// options for a typed query shows none; add a native nhsuk-select or an
// accessible autocomplete when such lookups matter.
export function SelectInput(properties: SelectInputProperties) {
  return <RadioButtonList {...properties} />;
}
