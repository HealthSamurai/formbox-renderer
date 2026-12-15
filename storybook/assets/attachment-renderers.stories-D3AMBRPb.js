import{j as o,A as c,E as s}from"./iframe-COyeiZz8.js";import{a as i}from"./helpers-C5parLl0.js";import{R as d}from"./renderer-DmHPUjCz.js";import"./preload-helper-PPVm8Dsz.js";import"./index-C5nsfUau.js";const u=`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="360" viewBox="0 0 600 360">
  <rect width="600" height="360" fill="#f8fafc"/>
  <g fill="none" stroke="#94a3b8" stroke-width="3">
    <circle cx="300" cy="60" r="36"/>
    <path d="M300 96 V220 M220 130 H380 M300 220 L240 330 M300 220 L360 330"/>
  </g>
</svg>`,g={url:s.AIDBOX_BACKGROUND_IMAGE,valueAttachment:{contentType:"image/svg+xml",data:btoa(u)}};function m(e,r){const t=[{url:s.ITEM_CONTROL,valueCodeableConcept:{coding:[{system:c,code:e}]}}];return e==="drawing-pad"&&r.backgroundImage&&t.push(g),{linkId:e,text:e==="signature"?"Patient signature":"Mark the pain area",type:"attachment",readOnly:r.readOnly,repeats:r.repeats,extension:t}}const w={title:"Renderers/Attachment",parameters:{layout:"padded",docs:{description:{component:"Attachment questions drawn by hand: the Aidbox `signature` and `drawing-pad` item controls. Answers are stored as PNG `valueAttachment`."}}},argTypes:{readOnly:{name:"Read-only",control:{type:"boolean"}},repeats:{name:"Repeats",control:{type:"boolean"}}},args:{readOnly:!1,repeats:!1,backgroundImage:!0}},n={name:"Signature",render:(e,r)=>o.jsx(d,{fhirVersion:"r5",questionnaire:i(m("signature",e)),storyId:r.id,mode:"node"})},a={name:"Drawing pad",argTypes:{backgroundImage:{name:"Background image",control:{type:"boolean"}}},render:(e,r)=>o.jsx(d,{fhirVersion:"r5",questionnaire:i(m("drawing-pad",e)),storyId:r.id,mode:"node"})};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  name: "Signature",
  render: (arguments_, context) => <Renderer fhirVersion="r5" questionnaire={buildQuestionnaire(buildAttachmentItem("signature", arguments_))} storyId={context.id} mode="node" />
}`,...n.parameters?.docs?.source}}};a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  name: "Drawing pad",
  argTypes: {
    backgroundImage: {
      name: "Background image",
      control: {
        type: "boolean"
      }
    }
  },
  render: (arguments_, context) => <Renderer fhirVersion="r5" questionnaire={buildQuestionnaire(buildAttachmentItem("drawing-pad", arguments_))} storyId={context.id} mode="node" />
}`,...a.parameters?.docs?.source}}};const I=["SignatureRenderer","DrawingPadRenderer"];export{a as DrawingPadRenderer,n as SignatureRenderer,I as __namedExportsOrder,w as default};
