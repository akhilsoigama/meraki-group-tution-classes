export { default as CommonCardView } from "./CommonCardView";
export type { CommonCardConfig } from "./CommonCardView";

export { default as CommonTableView } from "./CommonTableView";
export type { TableColumnConfig, TableRowActions } from "./CommonTableView";
export { default as DataViewContainer } from "./DataViewContainer";
export { default as ConfirmDeleteModal } from "./ConfirmDeleteModal";
export { default as CommonModal } from "./CommonModal";
export type { CommonModalProps } from "./CommonModal";
export { default as FixedFormLayout } from "./FixedFormLayout";
export type { FixedFormLayoutProps } from "./FixedFormLayout";
export { default as CommonSearchModal } from "./CommonSearchModal";
export type { CommonSearchModalProps } from "./CommonSearchModal";
export { default as CommonSearchBar } from "./CommonSearchBar";
export type { CommonSearchBarProps } from "./CommonSearchBar";
export { default as SEOHead } from "./SEOHead";
export { default as PageLoadingFallback } from "./PageLoadingFallback";
export { default as MerakiBrandLogo } from "./MerakiBrandLogo";

// Common Reusable Form Controls
export { default as CommonInput } from "../forms/CommonInput";
export type { CommonInputProps } from "../forms/CommonInput";

export { default as CommonSelect } from "../forms/CommonSelect";
export type { CommonSelectProps, CommonSelectOption } from "../forms/CommonSelect";

export { default as CommonDatePicker } from "../forms/CommonDatePicker";
export type { CommonDatePickerProps } from "../forms/CommonDatePicker";

export { default as CommonTimePicker } from "../forms/CommonTimePicker";
export type { CommonTimePickerProps } from "../forms/CommonTimePicker";

export { default as CommonTextarea } from "../forms/CommonTextarea";
export type { CommonTextareaProps } from "../forms/CommonTextarea";

export { default as CommonFileDropzone } from "./CommonFileDropzone";
export type { CommonFileDropzoneProps } from "./CommonFileDropzone";

// Standard Common Buttons
export {
  default as CommonButton,
  RefreshButton,
  BackButton,
  PrimaryActionButton,
} from "./CommonButton";
export type { CommonButtonProps, CommonButtonVariant } from "./CommonButton";

// Document & PDF Viewer
export { default as DocumentPreviewModal, resolveDocumentUrl } from "./DocumentPreviewModal";
export type { DocumentPreviewModalProps } from "./DocumentPreviewModal";

// Shared Doubts Components
export { DoubtMetadataChips } from "./DoubtMetadataChips";
export { DoubtFilterBar } from "./DoubtFilterBar";
export { DoubtAnswerBox } from "./DoubtAnswerBox";
export { CommonPagination, usePagination } from "./CommonPagination";
export type { DoubtStatusTab } from "./DoubtFilterBar";
export * from "./HeroIcons";
