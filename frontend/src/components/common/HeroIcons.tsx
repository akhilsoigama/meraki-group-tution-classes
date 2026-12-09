import React from "react";
import {
  AcademicCapIcon,
  ArrowDownTrayIcon,
  ArrowLeftIcon,
  ArrowPathIcon,
  ArrowRightIcon,
  ArrowRightStartOnRectangleIcon,
  ArrowTopRightOnSquareIcon,
  ArrowTrendingUpIcon,
  ArrowUpTrayIcon,
  BanknotesIcon,
  Bars3BottomLeftIcon,
  BellIcon,
  BoltIcon,
  BookOpenIcon,
  BuildingLibraryIcon,
  CalendarDaysIcon,
  CameraIcon,
  CheckBadgeIcon,
  CheckCircleIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  ClockIcon,
  CurrencyRupeeIcon,
  DocumentChartBarIcon,
  DocumentDuplicateIcon,
  DocumentPlusIcon,
  DocumentTextIcon,
  EllipsisVerticalIcon,
  EnvelopeIcon,
  ExclamationCircleIcon,
  ExclamationTriangleIcon,
  EyeIcon,
  EyeSlashIcon,
  InformationCircleIcon,
  KeyIcon,
  ListBulletIcon,
  LockClosedIcon,
  MagnifyingGlassIcon,
  MagnifyingGlassMinusIcon,
  MagnifyingGlassPlusIcon,
  MapPinIcon,
  MinusIcon,
  PaperAirplaneIcon,
  PaperClipIcon,
  PencilSquareIcon,
  PhoneIcon,
  PhotoIcon,
  PlusCircleIcon,
  PlusIcon,
  PrinterIcon,
  QuestionMarkCircleIcon,
  ShieldCheckIcon,
  SparklesIcon,
  Squares2X2Icon,
  TrashIcon,
  UserIcon,
  UsersIcon,
  XCircleIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";

export interface HeroIconProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
}

const withSizeProp = (
  IconComponent: React.ComponentType<React.SVGProps<SVGSVGElement>>
): React.FC<HeroIconProps> => {
  const Wrapped: React.FC<HeroIconProps> = ({ size, width, height, fill: _fill, ...rest }) => {
    const resolvedSize = size ?? width ?? height;
    return (
      <IconComponent
        {...(resolvedSize !== undefined ? { width: resolvedSize, height: resolvedSize } : {})}
        {...rest}
      />
    );
  };
  return Wrapped;
};

export const HeroMenuIcon = withSizeProp(Bars3BottomLeftIcon);
export const HeroLogOutIcon = withSizeProp(ArrowRightStartOnRectangleIcon);
export const HeroMoreVerticalIcon = withSizeProp(EllipsisVerticalIcon);
export const HeroPlusIcon = withSizeProp(PlusIcon);
export const HeroPlusFilledIcon = withSizeProp(PlusCircleIcon);
export const HeroMinusIcon = withSizeProp(MinusIcon);
export const HeroCheckIcon = withSizeProp(CheckIcon);
export const HeroCheckDoubleIcon = withSizeProp(CheckBadgeIcon);
export const HeroCheckCircleIcon = withSizeProp(CheckCircleIcon);
export const HeroCloseCircleIcon = withSizeProp(XCircleIcon);
export const HeroCloseIcon = withSizeProp(XMarkIcon);
export const HeroArrowRightIcon = withSizeProp(ArrowRightIcon);
export const HeroArrowLeftIcon = withSizeProp(ArrowLeftIcon);
export const HeroChevronRightIcon = withSizeProp(ChevronRightIcon);
export const HeroChevronLeftIcon = withSizeProp(ChevronLeftIcon);
export const HeroChevronUpIcon = withSizeProp(ChevronUpIcon);
export const HeroChevronDownIcon = withSizeProp(ChevronDownIcon);
export const HeroRefreshIcon = withSizeProp(ArrowPathIcon);

export const HeroFileTextIcon = withSizeProp(DocumentTextIcon);
export const HeroFileSpreadsheetIcon = withSizeProp(DocumentChartBarIcon);
export const HeroAddNoteIcon = withSizeProp(DocumentPlusIcon);
export const HeroBookIcon = withSizeProp(BookOpenIcon);
export const HeroEditIcon = withSizeProp(PencilSquareIcon);
export const HeroDeleteIcon = withSizeProp(TrashIcon);
export const HeroEyeIcon = withSizeProp(EyeIcon);
export const HeroEyeOffIcon = withSizeProp(EyeSlashIcon);
export const HeroSearchIcon = withSizeProp(MagnifyingGlassIcon);
export const HeroCopyIcon = withSizeProp(DocumentDuplicateIcon);
export const HeroLinkIcon = withSizeProp(ArrowTopRightOnSquareIcon);
export const HeroPaperclipIcon = withSizeProp(PaperClipIcon);
export const HeroPrinterIcon = withSizeProp(PrinterIcon);
export const HeroDownloadIcon = withSizeProp(ArrowDownTrayIcon);
export const HeroUploadIcon = withSizeProp(ArrowUpTrayIcon);
export const HeroSendIcon = withSizeProp(PaperAirplaneIcon);
export const HeroCameraIcon = withSizeProp(CameraIcon);
export const HeroImageIcon = withSizeProp(PhotoIcon);
export const HeroZoomInIcon = withSizeProp(MagnifyingGlassPlusIcon);
export const HeroZoomOutIcon = withSizeProp(MagnifyingGlassMinusIcon);

export const HeroCalendarIcon = withSizeProp(CalendarDaysIcon);
export const HeroClockIcon = withSizeProp(ClockIcon);
export const HeroUsersIcon = withSizeProp(UsersIcon);
export const HeroUserIcon = withSizeProp(UserIcon);
export const HeroGraduationIcon = withSizeProp(AcademicCapIcon);
export const HeroMailIcon = withSizeProp(EnvelopeIcon);
export const HeroPhoneIcon = withSizeProp(PhoneIcon);
export const HeroLockIcon = withSizeProp(LockClosedIcon);
export const HeroKeyIcon = withSizeProp(KeyIcon);
export const HeroShieldIcon = withSizeProp(ShieldCheckIcon);
export const HeroInfoIcon = withSizeProp(InformationCircleIcon);
export const HeroInfoFilledIcon = withSizeProp(InformationCircleIcon);
export const HeroHelpCircleIcon = withSizeProp(QuestionMarkCircleIcon);
export const HeroAlertCircleIcon = withSizeProp(ExclamationCircleIcon);
export const HeroWarningIcon = withSizeProp(ExclamationTriangleIcon);
export const HeroSparklesIcon = withSizeProp(SparklesIcon);
export const HeroZapIcon = withSizeProp(BoltIcon);
export const HeroTrendingIcon = withSizeProp(ArrowTrendingUpIcon);
export const HeroBellIcon = withSizeProp(BellIcon);
export const HeroScaleIcon = withSizeProp(CurrencyRupeeIcon);
export const HeroReceiptIcon = withSizeProp(BanknotesIcon);
export const HeroGridIcon = withSizeProp(Squares2X2Icon);
export const HeroListIcon = withSizeProp(ListBulletIcon);
export const HeroBuildingIcon = withSizeProp(BuildingLibraryIcon);
export const HeroMapPinIcon = withSizeProp(MapPinIcon);

export const HeroLoaderIcon: React.FC<HeroIconProps> = ({
  className = "",
}) => (
  <svg
    role="status"
    aria-label="Loading"
    viewBox="0 0 24 24"
    fill="none"
    className={`w-4 h-4 animate-spin text-meraki-teal ${className.replace(/\banimate-spin\b/g, "").trim()}`}
  >
    <circle
      className="opacity-25"
      cx="12"
      cy="12"
      r="10"
      stroke="currentColor"
      strokeWidth="3"
    />
    <path
      className="opacity-85"
      fill="currentColor"
      d="M4 12a8 8 0 018-8v3a5 5 0 00-5 5H4z"
    />
  </svg>
);
