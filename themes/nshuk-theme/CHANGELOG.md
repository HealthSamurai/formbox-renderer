# @formbox/nshuk-theme

## 0.4.4

### Patch Changes

- [#30](https://github.com/HealthSamurai/formbox-renderer/pull/30) [`a3b89d8`](https://github.com/HealthSamurai/formbox-renderer/commit/a3b89d84363d281e91257effcc67f1c26c6e9658) Thanks [@xamelon](https://github.com/xamelon)! - Support the Aidbox `signature` and `drawing-pad` item controls (`http://aidbox.io/questionnaire-itemControl`) on attachment questions. A signature answer is drawn with the theme `SignatureInput`; a drawing pad answer is drawn with the new optional `DrawingPadInput` theme component (pen, eraser, color, line width, clear) over the optional `http://aidbox.io/questionnaire-backgroundImage` extension. Both store a PNG `valueAttachment`. Only `@formbox/hs-theme` provides `DrawingPadInput`; with other themes a drawing pad question falls back to the regular file input.

  In `@formbox/hs-theme` the signature is drawn inline with a "Sign here" hint and can be expanded into a larger dialog; the drawing pad shows a compact preview and opens a dialog with a vertical toolbar for editing. `SignatureInputProperties` gains an optional `signedAt` (the signing time, formatted by the renderer), and the HS theme shows it under the signature; it comes from the attachment `creation` or from `Signature.when`, which the renderer now fills in when a FHIR signature is drawn. New strings: `signature.signedAt`, `signature.placeholder`, `signature.expandAction`, `signature.collapseAction`, `drawingPad.editAction`, `drawingPad.doneAction`.

  Breaking for custom themes: `@formbox/theme` replaces the `PerfectFreehand` export with the raster `DrawingCanvas` (signatures are now PNG instead of SVG).

- [#32](https://github.com/HealthSamurai/formbox-renderer/pull/32) [`fdaeb45`](https://github.com/HealthSamurai/formbox-renderer/commit/fdaeb45bc1558d8e9e5cab88457f113afba0396e) Thanks [@xamelon](https://github.com/xamelon)! - The NHS theme follows the NHS question pages and check answers patterns: one question per page with Back and Continue, "Question N of M", an error summary, then a "Check your answers" page with a Change link for every answer. Pages, groups and nested questions are flattened into steps. A completed response opens straight on the answers. The theme also uses the NHS page layout (header, grey background, footer) and shows choice questions as radios and checkboxes; a select no longer offers search.

  The renderer can validate a single node: `form.validateNode(node)` shows the errors of that node and its descendants only. Theme components receive `onValidate` on `QuestionScaffold`, and `readOnly` and `pagination.allPages` on `Form`.

  `Strings` has a new `steps` section with the texts of the NHS step flow. It is temporary, until themes can ship their own localized strings (#31); a host that builds its own `Strings` has to add it.

- Updated dependencies [[`a3b89d8`](https://github.com/HealthSamurai/formbox-renderer/commit/a3b89d84363d281e91257effcc67f1c26c6e9658), [`fdaeb45`](https://github.com/HealthSamurai/formbox-renderer/commit/fdaeb45bc1558d8e9e5cab88457f113afba0396e)]:
  - @formbox/theme@0.4.4

## 0.4.3

### Patch Changes

- Updated dependencies []:
  - @formbox/theme@0.4.3

## 0.4.2

### Patch Changes

- Updated dependencies []:
  - @formbox/theme@0.4.2

## 0.4.1

### Patch Changes

- [`545682a`](https://github.com/HealthSamurai/formbox-renderer/commit/545682a0239ccef04a6dd4db1cff5c9c02b9a26e) Thanks [@olimsaidov](https://github.com/olimsaidov)! - Add stable ids for rendered focusable controls so HTMX swaps can preserve focus and scroll position.

- Updated dependencies [[`545682a`](https://github.com/HealthSamurai/formbox-renderer/commit/545682a0239ccef04a6dd4db1cff5c9c02b9a26e)]:
  - @formbox/theme@0.4.1

## 0.4.0

### Minor Changes

- [`3550ef8`](https://github.com/HealthSamurai/formbox-renderer/commit/3550ef8c1784ee2d259cfa9614ba6ac3dec450cb) Thanks [@olimsaidov](https://github.com/olimsaidov)! - Bump all public Formbox packages for the HTMX renderer release.

### Patch Changes

- Updated dependencies [[`3550ef8`](https://github.com/HealthSamurai/formbox-renderer/commit/3550ef8c1784ee2d259cfa9614ba6ac3dec450cb)]:
  - @formbox/theme@0.4.0

## 0.3.0

### Minor Changes

- [`7e135ee`](https://github.com/HealthSamurai/formbox-renderer/commit/7e135ee5f63e6dcb088011fa055a1261aa899f97) Thanks [@olimsaidov](https://github.com/olimsaidov)! - Support more advanced behavior extensions

### Patch Changes

- Updated dependencies [[`7e135ee`](https://github.com/HealthSamurai/formbox-renderer/commit/7e135ee5f63e6dcb088011fa055a1261aa899f97)]:
  - @formbox/theme@0.3.0

## 0.2.1

### Patch Changes

- Updated dependencies []:
  - @formbox/theme@0.2.1

## 0.2.0

### Minor Changes

- [`90c09c1`](https://github.com/HealthSamurai/formbox-renderer/commit/90c09c1f2953bc4b50cd539d05878ca700220323) Thanks [@olimsaidov](https://github.com/olimsaidov)! - Support advanced rendering spec

### Patch Changes

- Updated dependencies [[`90c09c1`](https://github.com/HealthSamurai/formbox-renderer/commit/90c09c1f2953bc4b50cd539d05878ca700220323)]:
  - @formbox/theme@0.2.0

## 0.1.0

### Minor Changes

- [`bb1f487`](https://github.com/HealthSamurai/formbox-renderer/commit/bb1f487c84776f6cdf0007815f34f084bf1292aa) Thanks [@olimsaidov](https://github.com/olimsaidov)! - Support FHIR R4

### Patch Changes

- Updated dependencies [[`bb1f487`](https://github.com/HealthSamurai/formbox-renderer/commit/bb1f487c84776f6cdf0007815f34f084bf1292aa)]:
  - @formbox/theme@0.1.0

## 0.0.6

### Patch Changes

- [`4a3d1f3`](https://github.com/HealthSamurai/formbox-renderer/commit/4a3d1f30d76bebeea4e988a1c7acb0c3e03c477a) Thanks [@olimsaidov](https://github.com/olimsaidov)! - Patch release.

- Updated dependencies [[`4a3d1f3`](https://github.com/HealthSamurai/formbox-renderer/commit/4a3d1f30d76bebeea4e988a1c7acb0c3e03c477a)]:
  - @formbox/theme@0.0.6

## 0.0.5

### Patch Changes

- [`aa25662`](https://github.com/HealthSamurai/formbox-renderer/commit/aa25662d6d874d491f659036b5099e2e931f6718) Thanks [@olimsaidov](https://github.com/olimsaidov)! - Patch release.

- Updated dependencies [[`aa25662`](https://github.com/HealthSamurai/formbox-renderer/commit/aa25662d6d874d491f659036b5099e2e931f6718)]:
  - @formbox/theme@0.0.5

## 0.0.4

### Patch Changes

- [`b939f67`](https://github.com/HealthSamurai/formbox-renderer/commit/b939f67eb2750a78d4acaf8ffb7aeee8a0f360fa) Thanks [@olimsaidov](https://github.com/olimsaidov)! - Release packages

- Updated dependencies [[`b939f67`](https://github.com/HealthSamurai/formbox-renderer/commit/b939f67eb2750a78d4acaf8ffb7aeee8a0f360fa)]:
  - @formbox/theme@0.0.4

## 0.0.3

### Patch Changes

- Initial publish

- Updated dependencies []:
  - @formbox/theme@0.0.3
