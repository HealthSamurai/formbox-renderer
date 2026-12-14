import type { ComponentType, ReactNode } from "react";
import type { CustomExtensionValues } from "./custom-extension.tsx";

export type FormProperties = {
  id?: string | undefined;
  onSubmit?: (() => void) | undefined;
  onCancel?: (() => void) | undefined;
  children: ReactNode;
  pagination?: FormPagination | undefined;
  title?: string | undefined;
  description?: string | undefined;
  languageSelector?: ReactNode;
  errors?: ReactNode;
  before?: ReactNode;
  after?: ReactNode;
  signature?: ReactNode;
  customExtensions?: CustomExtensionValues | undefined;
  /** Optional sequential question-page journey supplied by the renderer. */
  workflow?: FormWorkflow | undefined;
  /** Blocking issues for the active page or final review, with navigation targets. */
  errorSummary?: readonly FormErrorSummaryItem[] | undefined;
  /** Changes on each validation attempt, including repeated invalid submissions. */
  validationAttempt?: number | undefined;
};

export type FormErrorSummaryItem = {
  key: string;
  message: string;
  targetId: string | undefined;
  onNavigate: (() => void) | undefined;
};

export type FormAnswerItem = {
  key: string;
  label: ReactNode;
  value: ReactNode;
  /** Undefined when the entry mode does not allow changing earlier answers. */
  onChange: (() => void) | undefined;
  /** Position among answerable pages, matching the page caption; display pages are not counted. */
  questionNumber: number | undefined;
};

export type FormWorkflow = {
  current: number;
  total: number;
  /** Position of the current page among answerable pages; undefined on display-only pages. */
  questionNumber: number | undefined;
  /** Count of answerable pages; display-only pages are not counted. */
  questionTotal: number;
  headingId: string | undefined;
  onBack: (() => void) | undefined;
  onContinue: () => void;
  validateCurrentPage: () => boolean;
  goToPage: ((index: number) => void) | undefined;
  answerItems: readonly FormAnswerItem[];
};

export type FormComponent = ComponentType<FormProperties>;

export type FormPagination = {
  current: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
  disabledPrev: boolean;
  disabledNext: boolean;
};
