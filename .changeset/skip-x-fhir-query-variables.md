---
"@formbox/renderer": patch
"@formbox/htmx": patch
---

Do not apply expressions in languages other than `text/fhirpath` instead of reporting "unsupported expression language". Such an extension behaves as if it were absent: `enableWhenExpression` falls back to static `enableWhen`, `answerExpression` to static `answerOption`, cqf expressions to the static value, and constraints are skipped. Named variables in such languages resolve to an empty value. This covers `application/x-fhir-query` variables that the host resolves during population.
