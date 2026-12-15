# @formbox/hs-theme

## 0.5.3

### Patch Changes

- [#30](https://github.com/HealthSamurai/formbox-renderer/pull/30) [`a3b89d8`](https://github.com/HealthSamurai/formbox-renderer/commit/a3b89d84363d281e91257effcc67f1c26c6e9658) Thanks [@xamelon](https://github.com/xamelon)! - Support the Aidbox `signature` and `drawing-pad` item controls (`http://aidbox.io/questionnaire-itemControl`) on attachment questions. A signature answer is drawn with the theme `SignatureInput`; a drawing pad answer is drawn with the new optional `DrawingPadInput` theme component (pen, eraser, color, line width, clear) over the optional `http://aidbox.io/questionnaire-backgroundImage` extension. Both store a PNG `valueAttachment`. Only `@formbox/hs-theme` provides `DrawingPadInput`; with other themes a drawing pad question falls back to the regular file input.

  In `@formbox/hs-theme` the signature is drawn inline with a "Sign here" hint and can be expanded into a larger dialog; the drawing pad shows a compact preview and opens a dialog with a vertical toolbar for editing. `SignatureInputProperties` gains an optional `signedAt` (the signing time, formatted by the renderer), and the HS theme shows it under the signature; it comes from the attachment `creation` or from `Signature.when`, which the renderer now fills in when a FHIR signature is drawn. New strings: `signature.signedAt`, `signature.placeholder`, `signature.expandAction`, `signature.collapseAction`, `drawingPad.editAction`, `drawingPad.doneAction`.

  Breaking for custom themes: `@formbox/theme` replaces the `PerfectFreehand` export with the raster `DrawingCanvas` (signatures are now PNG instead of SVG).

- Updated dependencies [[`a3b89d8`](https://github.com/HealthSamurai/formbox-renderer/commit/a3b89d84363d281e91257effcc67f1c26c6e9658), [`fdaeb45`](https://github.com/HealthSamurai/formbox-renderer/commit/fdaeb45bc1558d8e9e5cab88457f113afba0396e)]:
  - @formbox/theme@0.4.4

## 0.5.2

### Patch Changes

- Updated dependencies []:
  - @formbox/theme@0.4.3

## 0.5.1

### Patch Changes

- Updated dependencies []:
  - @formbox/theme@0.4.2

## 0.5.0

### Minor Changes

- [#22](https://github.com/HealthSamurai/formbox-renderer/pull/22) [`d2664de`](https://github.com/HealthSamurai/formbox-renderer/commit/d2664de3372fd04a219de571cbd946933236a23f) Thanks [@xamelon](https://github.com/xamelon)! - Rebuild the theme on `@health-samurai/react-components` and Tailwind CSS v4 instead of Linaria. Controls, typography and colors now follow the Health Samurai UI kit. The theme CSS includes Tailwind's preflight reset. The Inter and JetBrains Mono fonts are no longer implied: the host page loads them (see the theme README).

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
