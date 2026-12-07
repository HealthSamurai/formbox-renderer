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

Breaking for custom themes: the theme contract requires a `DrawingPadInput` component, and `@formbox/theme` replaces the `PerfectFreehand` export with the raster `DrawingCanvas` (signatures are now PNG instead of SVG).
