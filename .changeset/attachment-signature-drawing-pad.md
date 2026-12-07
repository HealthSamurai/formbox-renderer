---
"@formbox/renderer": minor
"@formbox/theme": minor
"@formbox/strings": minor
"@formbox/hs-theme": minor
"@formbox/nshuk-theme": minor
"@formbox/antd-theme": minor
"@formbox/mantine-theme": minor
---

Support the Aidbox `signature` and `drawing-pad` item controls (`http://aidbox.io/questionnaire-itemControl`) on attachment questions. A signature answer is drawn with the theme `SignatureInput`; a drawing pad answer is drawn with the new `DrawingPadInput` (pen, eraser, color, line width, clear) over the optional `http://aidbox.io/questionnaire-backgroundImage` extension. Both store a PNG `valueAttachment`.

In `@formbox/hs-theme` the signature is drawn inline with a "Sign here" hint and can be expanded into a larger dialog; the drawing pad shows a compact preview and opens a dialog with a vertical toolbar for editing. New strings: `signature.placeholder`, `signature.expandAction`, `signature.collapseAction`, `drawingPad.editAction`, `drawingPad.doneAction`.

Breaking for custom themes: the theme contract requires a `DrawingPadInput` component, and `@formbox/theme` replaces the `PerfectFreehand` export with the raster `DrawingCanvas` (signatures are now PNG instead of SVG).
