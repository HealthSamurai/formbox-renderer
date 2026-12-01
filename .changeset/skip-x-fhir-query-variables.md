---
"@formbox/renderer": patch
"@formbox/htmx": patch
---

Skip `application/x-fhir-query` variables instead of reporting "unsupported expression language". These queries are resolved by the host during population, so the renderer treats such variables as empty without an error. Variables in other unsupported languages still report an error.
