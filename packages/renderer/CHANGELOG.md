# @formbox/renderer

## 0.4.3

### Patch Changes

- [#27](https://github.com/HealthSamurai/formbox-renderer/pull/27) [`f38dad7`](https://github.com/HealthSamurai/formbox-renderer/commit/f38dad7a35026733d5c5e3e1da31586a9b51bf9f) Thanks [@xamelon](https://github.com/xamelon)! - Do not apply expressions in languages other than `text/fhirpath` instead of reporting "unsupported expression language". Such an extension behaves as if it were absent: `enableWhenExpression` falls back to static `enableWhen`, `answerExpression` to static `answerOption`, cqf expressions to the static value, and constraints are skipped. Named variables in such languages resolve to an empty value. This covers `application/x-fhir-query` variables that the host resolves during population.

- [#26](https://github.com/HealthSamurai/formbox-renderer/pull/26) [`9e1bbfe`](https://github.com/HealthSamurai/formbox-renderer/commit/9e1bbfe46e07fbc7a02e970ce28be50b64877034) Thanks [@xamelon](https://github.com/xamelon)! - Update FHIRPath to the latest 4.x release, 4.11.0. Raise the renderer peer dependency and the HTMX dependency to `^4.11.0`, remaining compatible with hosts using FHIRPath 4.11 without requiring a migration to 5.x.

- Updated dependencies []:
  - @formbox/theme@0.4.3
  - @formbox/fhir@0.4.3
  - @formbox/strings@0.4.3

## 0.4.2

### Patch Changes

- [#24](https://github.com/HealthSamurai/formbox-renderer/pull/24) [`e801ef6`](https://github.com/HealthSamurai/formbox-renderer/commit/e801ef6372950c1d3c1c50fa039cd529f45c9811) Thanks [@xamelon](https://github.com/xamelon)! - Delegate expression-based population to the host. The renderer no longer evaluates `initialExpression`; `itemPopulationContext` remains ignored. Populate the QuestionnaireResponse before rendering, for example with a server-side `Questionnaire/$populate` operation.

  This removes previously supported client-side `initialExpression` behavior. Static `Questionnaire.item.initial` defaults and runtime expressions remain supported.

- Updated dependencies []:
  - @formbox/theme@0.4.2
  - @formbox/fhir@0.4.2
  - @formbox/strings@0.4.2

## 0.4.1

### Patch Changes

- [`545682a`](https://github.com/HealthSamurai/formbox-renderer/commit/545682a0239ccef04a6dd4db1cff5c9c02b9a26e) Thanks [@olimsaidov](https://github.com/olimsaidov)! - Add stable ids for rendered focusable controls so HTMX swaps can preserve focus and scroll position.

- Updated dependencies [[`545682a`](https://github.com/HealthSamurai/formbox-renderer/commit/545682a0239ccef04a6dd4db1cff5c9c02b9a26e)]:
  - @formbox/theme@0.4.1
  - @formbox/strings@0.4.1
  - @formbox/fhir@0.4.1

## 0.4.0

### Minor Changes

- [`3550ef8`](https://github.com/HealthSamurai/formbox-renderer/commit/3550ef8c1784ee2d259cfa9614ba6ac3dec450cb) Thanks [@olimsaidov](https://github.com/olimsaidov)! - Bump all public Formbox packages for the HTMX renderer release.

### Patch Changes

- Updated dependencies [[`3550ef8`](https://github.com/HealthSamurai/formbox-renderer/commit/3550ef8c1784ee2d259cfa9614ba6ac3dec450cb)]:
  - @formbox/fhir@0.4.0
  - @formbox/strings@0.4.0
  - @formbox/theme@0.4.0

## 0.3.0

### Minor Changes

- [`7e135ee`](https://github.com/HealthSamurai/formbox-renderer/commit/7e135ee5f63e6dcb088011fa055a1261aa899f97) Thanks [@olimsaidov](https://github.com/olimsaidov)! - Support more advanced behavior extensions

### Patch Changes

- Updated dependencies [[`7e135ee`](https://github.com/HealthSamurai/formbox-renderer/commit/7e135ee5f63e6dcb088011fa055a1261aa899f97)]:
  - @formbox/fhir@0.3.0
  - @formbox/strings@0.3.0
  - @formbox/theme@0.3.0

## 0.2.1

### Patch Changes

- [`ac3fa39`](https://github.com/HealthSamurai/formbox-renderer/commit/ac3fa39530e818925acf7c7ef233522ae091caf9) Thanks [@olimsaidov](https://github.com/olimsaidov)! - Hide `Coding` system URL in option labels and selected display values.

- Updated dependencies []:
  - @formbox/theme@0.2.1
  - @formbox/fhir@0.2.1
  - @formbox/strings@0.2.1

## 0.2.0

### Minor Changes

- [`90c09c1`](https://github.com/HealthSamurai/formbox-renderer/commit/90c09c1f2953bc4b50cd539d05878ca700220323) Thanks [@olimsaidov](https://github.com/olimsaidov)! - Support advanced rendering spec

### Patch Changes

- Updated dependencies [[`90c09c1`](https://github.com/HealthSamurai/formbox-renderer/commit/90c09c1f2953bc4b50cd539d05878ca700220323)]:
  - @formbox/fhir@0.2.0
  - @formbox/strings@0.2.0
  - @formbox/theme@0.2.0

## 0.1.0

### Minor Changes

- [`bb1f487`](https://github.com/HealthSamurai/formbox-renderer/commit/bb1f487c84776f6cdf0007815f34f084bf1292aa) Thanks [@olimsaidov](https://github.com/olimsaidov)! - Support FHIR R4

## 0.0.6

### Patch Changes

- [`4a3d1f3`](https://github.com/HealthSamurai/formbox-renderer/commit/4a3d1f30d76bebeea4e988a1c7acb0c3e03c477a) Thanks [@olimsaidov](https://github.com/olimsaidov)! - Patch release.

## 0.0.5

### Patch Changes

- [`aa25662`](https://github.com/HealthSamurai/formbox-renderer/commit/aa25662d6d874d491f659036b5099e2e931f6718) Thanks [@olimsaidov](https://github.com/olimsaidov)! - Patch release.

## 0.0.4

### Patch Changes

- [`b939f67`](https://github.com/HealthSamurai/formbox-renderer/commit/b939f67eb2750a78d4acaf8ffb7aeee8a0f360fa) Thanks [@olimsaidov](https://github.com/olimsaidov)! - Release packages

## 0.0.3

### Patch Changes

- Initial publish
