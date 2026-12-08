import React from "react";
import { Spinner } from "@heroui/react";
import {
  Activity,
  AddNoteBulkIcon,
  AlignBottomBoldIcon,
  AlignTopBoldIcon,
  AnchorIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  CalendarBoldIcon,
  Camera,
  CheckIcon as SharedCheckIcon,
  CheckLinearIcon,
  ChevronCircleTopLinearIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  ClockCircleLinearIcon,
  CloseFilledIcon,
  CloseIcon,
  CopyDocumentBulkIcon,
  CopyLinearIcon,
  DangerIcon,
  DeleteIcon,
  EditDocumentBulkIcon,
  EditIcon,
  EllipsisIcon,
  EyeIcon,
  EyeSlashFilledIcon,
  Flash,
  ForwardIcon,
  InfoCircleIcon,
  InfoFilledIcon,
  LinkIcon,
  LockFilledIcon,
  MailFilledIcon,
  Minus,
  MonitorMobileIcon,
  NewFile,
  Notification,
  Plus,
  PlusFilledIcon,
  Scale,
  SearchLinearIcon,
  SendFilledIcon,
  ShieldSecurityIcon,
  ShoppingCartBoldIcon,
  SuccessIcon,
  TagUser,
  Unlock,
  User,
  WarningIcon,
} from "@heroui/shared-icons";

export interface HeroIconProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
}

const wrapHeroIcon = (
  IconComponent: React.ComponentType<any>,
  extraProps: Record<string, any> = {}
): React.FC<HeroIconProps> => {
  const Wrapped: React.FC<HeroIconProps> = ({ size, width, height, ...rest }) => {
    const resolvedSize = size ?? width ?? height;
    return (
      <IconComponent
        {...extraProps}
        {...(resolvedSize !== undefined ? { width: resolvedSize, height: resolvedSize } : {})}
        {...rest}
      />
    );
  };
  return Wrapped;
};

// Direct HeroUI wrapped icons ensuring proper fill/stroke & size support
export const HeroMenuIcon: React.FC<HeroIconProps> = ({
  size,
  width,
  height,
  ...rest
}) => {
  const resolvedSize = size ?? width ?? height;
  return (
    <svg
      aria-hidden="true"
      fill="none"
      focusable="false"
      height={resolvedSize ?? "1em"}
      role="presentation"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      viewBox="0 0 24 24"
      width={resolvedSize ?? "1em"}
      {...rest}
    >
      <path d="M4 6.75h9.5" />
      <path d="M4 12h16" />
      <path d="M10.5 17.25H20" />
    </svg>
  );
};
export const HeroLogOutIcon = wrapHeroIcon(ForwardIcon);
export const HeroMoreVerticalIcon = wrapHeroIcon(EllipsisIcon);
export const HeroPlusIcon = wrapHeroIcon(Plus, { fill: "currentColor" });
export const HeroPlusFilledIcon = wrapHeroIcon(PlusFilledIcon);
export const HeroMinusIcon = wrapHeroIcon(Minus, { fill: "currentColor" });
export const HeroCheckIcon = wrapHeroIcon(CheckLinearIcon);
export const HeroCheckDoubleIcon = wrapHeroIcon(SharedCheckIcon, { filled: true });
export const HeroCheckCircleIcon = wrapHeroIcon(SuccessIcon, { fill: "currentColor" });
export const HeroCloseCircleIcon = wrapHeroIcon(CloseFilledIcon);
export const HeroCloseIcon = wrapHeroIcon(CloseIcon);
export const HeroArrowRightIcon = wrapHeroIcon(ArrowRightIcon);
export const HeroArrowLeftIcon = wrapHeroIcon(ArrowLeftIcon);
export const HeroChevronRightIcon = wrapHeroIcon(ChevronRightIcon);
export const HeroChevronLeftIcon = wrapHeroIcon(ChevronLeftIcon);
export const HeroChevronUpIcon = wrapHeroIcon(ChevronUpIcon);
export const HeroChevronDownIcon = wrapHeroIcon(ChevronDownIcon);
export const HeroRefreshIcon = wrapHeroIcon(ChevronCircleTopLinearIcon);

export const HeroFileTextIcon = wrapHeroIcon(NewFile, { fill: "currentColor" });
export const HeroFileSpreadsheetIcon = wrapHeroIcon(CopyDocumentBulkIcon);
export const HeroAddNoteIcon = wrapHeroIcon(AddNoteBulkIcon);
export const HeroBookIcon = wrapHeroIcon(EditDocumentBulkIcon);
export const HeroEditIcon = wrapHeroIcon(EditIcon);
export const HeroDeleteIcon = wrapHeroIcon(DeleteIcon);
export const HeroEyeIcon = wrapHeroIcon(EyeIcon);
export const HeroEyeOffIcon = wrapHeroIcon(EyeSlashFilledIcon);
export const HeroSearchIcon = wrapHeroIcon(SearchLinearIcon);
export const HeroCopyIcon = wrapHeroIcon(CopyLinearIcon);
export const HeroLinkIcon = wrapHeroIcon(LinkIcon);
export const HeroPaperclipIcon = wrapHeroIcon(AnchorIcon);
export const HeroPrinterIcon = wrapHeroIcon(CopyDocumentBulkIcon);
export const HeroDownloadIcon = wrapHeroIcon(AlignBottomBoldIcon);
export const HeroUploadIcon = wrapHeroIcon(AlignTopBoldIcon);
export const HeroSendIcon = wrapHeroIcon(SendFilledIcon);
export const HeroCameraIcon = wrapHeroIcon(Camera, { fill: "currentColor" });
export const HeroImageIcon = wrapHeroIcon(Camera, { fill: "currentColor" });
export const HeroZoomInIcon = wrapHeroIcon(PlusFilledIcon);
export const HeroZoomOutIcon = wrapHeroIcon(Minus, { fill: "currentColor" });

export const HeroCalendarIcon = wrapHeroIcon(CalendarBoldIcon);
export const HeroClockIcon = wrapHeroIcon(ClockCircleLinearIcon);
export const HeroUsersIcon = wrapHeroIcon(TagUser, { fill: "currentColor" });
export const HeroUserIcon = wrapHeroIcon(User, { fill: "currentColor" });
export const HeroGraduationIcon = wrapHeroIcon(TagUser, { fill: "currentColor" });
export const HeroMailIcon = wrapHeroIcon(MailFilledIcon);
export const HeroPhoneIcon = wrapHeroIcon(MonitorMobileIcon);
export const HeroLockIcon = wrapHeroIcon(LockFilledIcon);
export const HeroKeyIcon = wrapHeroIcon(Unlock, { fill: "currentColor" });
export const HeroShieldIcon = wrapHeroIcon(ShieldSecurityIcon);
export const HeroInfoIcon = wrapHeroIcon(InfoCircleIcon, { fill: "currentColor" });
export const HeroInfoFilledIcon = wrapHeroIcon(InfoFilledIcon, { fill: "currentColor" });
export const HeroHelpCircleIcon = wrapHeroIcon(InfoCircleIcon, { fill: "currentColor" });
export const HeroAlertCircleIcon = wrapHeroIcon(DangerIcon, { fill: "currentColor" });
export const HeroWarningIcon = wrapHeroIcon(WarningIcon);
export const HeroSparklesIcon = wrapHeroIcon(Flash, { fill: "currentColor" });
export const HeroZapIcon = wrapHeroIcon(Flash, { fill: "currentColor" });
export const HeroTrendingIcon = wrapHeroIcon(Activity, { fill: "currentColor" });
export const HeroBellIcon = wrapHeroIcon(Notification, { fill: "currentColor" });
export const HeroScaleIcon = wrapHeroIcon(Scale, { fill: "currentColor" });
export const HeroReceiptIcon = wrapHeroIcon(ShoppingCartBoldIcon);
export const HeroGridIcon = wrapHeroIcon(MonitorMobileIcon);
export const HeroListIcon: React.FC<HeroIconProps> = ({
  size,
  width,
  height,
  ...rest
}) => {
  const resolvedSize = size ?? width ?? height;
  return (
    <svg
      aria-hidden="true"
      fill="none"
      focusable="false"
      height={resolvedSize ?? "1em"}
      role="presentation"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.85}
      viewBox="0 0 24 24"
      width={resolvedSize ?? "1em"}
      {...rest}
    >
      <path d="M8 6h13M8 12h13M8 18h13" />
      <circle cx="3.5" cy="6" r="1" fill="currentColor" stroke="none" />
      <circle cx="3.5" cy="12" r="1" fill="currentColor" stroke="none" />
      <circle cx="3.5" cy="18" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
};
export const HeroBuildingIcon = wrapHeroIcon(MonitorMobileIcon);
export const HeroMapPinIcon = wrapHeroIcon(AnchorIcon);

export const HeroLoaderIcon: React.FC<{ className?: string; size?: number | string }> = ({
  className = "",
}) => (
  <Spinner
    size="sm"
    color="primary"
    className={className.replace(/\banimate-spin\b/g, "").trim()}
  />
);
