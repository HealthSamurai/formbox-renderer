# @formbox/nshuk-theme

NHS Design System theme for Formbox Renderer. See the NHS Design System at https://service-manual.nhs.uk/design-system.

## Install

```bash
pnpm add @formbox/renderer @formbox/nshuk-theme
# or
npm install @formbox/renderer @formbox/nshuk-theme
```

## Use

```tsx
import Renderer from "@formbox/renderer";
import { theme } from "@formbox/nshuk-theme";
import "@formbox/nshuk-theme/style.css";

<Renderer fhirVersion="r5" questionnaire={questionnaire} theme={theme} />;
```

## Question-page journey

The theme opts into `formLayout: "question-pages"`. Each visible top-level item is
one page; related questions inside a group stay together. Header/footer groups
remain outside the page sequence. This is a theme preference: other themes keep
their existing layout unless they opt in explicitly.

- The current question/group label is the page's main heading.
- **Continue** validates the current page, not unanswered future pages.
- **Back** preserves answers. Conditional pages follow the renderer's enablement.
- After the last page, **Check your answers** shows static values with **Change**
  links. Change returns to that page and Continue returns directly to review.
- Only review offers **Submit**, which still runs whole-questionnaire validation.
- There is no implicit Cancel button. The renderer's legacy `onCancel` resets
  validation state, not answers; it is not a save-and-exit operation.
- Error summaries include links to affected controls, focus after failed
  validation attempts, and an `Error: ` document-title prefix while errors exist.

For an intentionally single-screen form, override the preference explicitly:

```tsx
const singleScreenNhsTheme = { ...theme, formLayout: undefined };
```

Short automatic single-choice lists (up to 7 options, without a custom-answer
form) use radios. Explicit dropdown/search item controls remain dropdown/search
controls; long lists keep search. Set the FHIR `questionnaire-itemControl`
extension if the questionnaire requires a particular control.

### Integration responsibilities

The host application still owns persistence, confirmation after submission,
exit actions, routing and browser-history integration. The theme does not add
NHS App session management, save-and-exit endpoints, an application header, or a
timer. A question-page journey is not by itself a complete accessibility audit
or a claim of NHS certification. In particular, test host browser Back behaviour,
all required input types and accommodations in the intended environment.

See the Storybook example **Examples / NHS question pages** and regression tests
in `spec/test/renderer/nhs-theme/index.test.tsx`.

Guidance:

- [Question pages](https://service-manual.nhs.uk/design-system/patterns/question-pages)
- [Check answers](https://service-manual.nhs.uk/design-system/patterns/check-answers)
- [Error summary](https://service-manual.nhs.uk/design-system/components/error-summary)
- [Radios](https://service-manual.nhs.uk/design-system/components/radios)
