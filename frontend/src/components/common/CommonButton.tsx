import React from "react";
import { Button, ButtonProps } from "@heroui/react";
import {
  HeroRefreshIcon,
  HeroArrowLeftIcon,
  HeroPlusIcon,
} from "./HeroIcons";

export type CommonButtonVariant =
  | "primary"
  | "secondary"
  | "light"
  | "danger"
  | "success"
  | "flat"
  | "outline";

export interface CommonButtonProps extends Omit<ButtonProps, "variant" | "color"> {
  variant?: CommonButtonVariant;
}

/**
 * Standardized reusable button adhering strictly to Institute Theme and HeroUI design system.
 */
export const CommonButton: React.FC<CommonButtonProps> = ({
  variant = "primary",
  className = "",
  children,
  ...props
}) => {
  let variantClass = "";
  let heroUIVariant: ButtonProps["variant"] = "solid";
  let heroUIColor: ButtonProps["color"] = "default";

  switch (variant) {
    case "primary":
      variantClass =
        "bg-meraki-teal hover:bg-meraki-teal-hover text-white font-bold shadow-xs";
      heroUIColor = "primary";
      break;
    case "secondary":
      variantClass =
        "bg-meraki-lavender hover:bg-meraki-lavender-hover text-white font-bold shadow-xs";
      break;
    case "danger":
      variantClass =
        "bg-rose-600 hover:bg-rose-700 text-white font-bold shadow-xs";
      heroUIColor = "danger";
      break;
    case "success":
      variantClass =
        "bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-xs";
      heroUIColor = "success";
      break;
    case "light":
      heroUIVariant = "light";
      variantClass =
        "text-meraki-muted hover:text-meraki-deep-teal dark:hover:text-white font-semibold";
      break;
    case "flat":
      heroUIVariant = "flat";
      variantClass =
        "bg-slate-100 dark:bg-zinc-800 text-meraki-deep-teal dark:text-zinc-200 font-bold";
      break;
    case "outline":
      heroUIVariant = "bordered";
      variantClass =
        "border border-slate-200 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 font-semibold";
      break;
  }

  return (
    <Button
      variant={heroUIVariant}
      color={heroUIColor}
      className={`rounded-xl text-xs font-heading transition-all ${variantClass} ${className}`}
      {...props}
    >
      {children}
    </Button>
  );
};

/**
 * Common Refresh Button with auto-spinning icon
 */
export const RefreshButton: React.FC<{
  onPress: () => void;
  isLoading?: boolean;
  className?: string;
  label?: string;
}> = ({ onPress, isLoading = false, className = "", label = "Refresh" }) => (
  <CommonButton
    variant="light"
    size="sm"
    startContent={
      <HeroRefreshIcon
        width={14}
        height={14}
        className={isLoading ? "animate-spin" : ""}
      />
    }
    onPress={onPress}
    className={className}
  >
    {label}
  </CommonButton>
);

/**
 * Common Back Navigation Button
 */
export const BackButton: React.FC<{
  onPress: () => void;
  className?: string;
  label?: string;
}> = ({ onPress, className = "", label = "Back" }) => (
  <CommonButton
    variant="flat"
    size="sm"
    startContent={<HeroArrowLeftIcon width={15} height={15} />}
    onPress={onPress}
    className={className}
  >
    {label}
  </CommonButton>
);

/**
 * Common Primary Action Button (e.g. Create / Add / Save)
 */
export const PrimaryActionButton: React.FC<{
  onPress: () => void;
  startIcon?: React.ReactNode;
  isLoading?: boolean;
  className?: string;
  children: React.ReactNode;
}> = ({ onPress, startIcon = <HeroPlusIcon size={15} />, isLoading = false, className = "", children }) => (
  <CommonButton
    variant="primary"
    size="sm"
    startContent={!isLoading && startIcon}
    isLoading={isLoading}
    onPress={onPress}
    className={className}
  >
    {children}
  </CommonButton>
);

export default CommonButton;
