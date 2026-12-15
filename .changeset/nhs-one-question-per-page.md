---
"@formbox/renderer": minor
"@formbox/theme": minor
"@formbox/strings": minor
"@formbox/nshuk-theme": minor
---

The NHS theme follows the NHS question pages and check answers patterns: one question per page with Back and Continue, "Question N of M", an error summary, then a "Check your answers" page with a Change link for every answer. Pages, groups and nested questions are flattened into steps. A completed response opens straight on the answers. The theme also uses the NHS page layout (header, grey background, footer) and shows choice questions as radios and checkboxes; a select no longer offers search.

The renderer can validate a single node: `form.validateNode(node)` shows the errors of that node and its descendants only. Theme components receive `onValidate` on `QuestionScaffold`, and `readOnly` and `pagination.allPages` on `Form`.

`Strings` has a new `steps` section with the texts of the NHS step flow. It is temporary, until themes can ship their own localized strings (#31); a host that builds its own `Strings` has to add it.
