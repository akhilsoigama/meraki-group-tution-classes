import React from "react";
import {
  Card,
  CardBody,
  Skeleton,
  Avatar,
  Chip,
  Button,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  DropdownSection,
} from "@heroui/react";
import { MoreVertical, Pencil, Plus, Trash2 } from "lucide-react";

export interface CommonCardConfig {
  title: string;
  subtitle?: string;
  avatarText?: string;
  avatarUrl?: string;
  badge?: {
    label: string;
    color?: "default" | "primary" | "secondary" | "success" | "warning" | "danger";
  };
  stats?: {
    left: {
      label: string;
      value: string;
      subValue?: string;
    };
    right: {
      label: string;
      value: string;
      isGood?: boolean;
      caption?: string;
    };
  };
  details?: Array<{
    label: string;
    value: string | number | undefined | null;
    icon?: React.ComponentType<{ size?: number | string; className?: string }>;
  }>;
  customBody?: React.ReactNode;
  footer?: {
    left?: string;
    right?: string;
  };
  actions?: {
    onEdit?: () => void;
    onCreateNew?: () => void;
    onDelete?: () => void;
    customActions?: Array<{
      key: string;
      label: string;
      icon?: React.ReactNode;
      color?: "default" | "primary" | "secondary" | "success" | "warning" | "danger";
      className?: string;
      onPress: () => void;
    }>;
    editLabel?: string;
    createLabel?: string;
    deleteLabel?: string;
  };
}

interface CommonCardViewProps<T> {
  data: T[];
  renderCard?: (item: T) => React.ReactNode;
  cardConfig?: (item: T) => CommonCardConfig;
  isLoading?: boolean;
  emptyContent?: React.ReactNode;
  rowKey: (item: T) => string | number;
  skeletonCount?: number;
  gridClassName?: string;
}

export default function CommonCardView<T>({
  data,
  renderCard,
  cardConfig,
  isLoading = false,
  emptyContent,
  rowKey,
  skeletonCount = 6,
  gridClassName = "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4",
}: CommonCardViewProps<T>) {
  if (isLoading) {
    return (
      <div className={gridClassName}>
        {Array.from({ length: skeletonCount }).map((_, idx) => (
          <Card
            key={`card-skel-${idx}`}
            shadow="none"
            className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 rounded-2xl p-1 shadow-2xs"
          >
            <CardBody className="p-4 sm:p-5 flex flex-col justify-between gap-3.5">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <Skeleton className="w-10 h-10 rounded-xl" />
                  <div className="space-y-1.5">
                    <Skeleton className="h-4 w-28 rounded-lg" />
                    <Skeleton className="h-3 w-16 rounded-md" />
                  </div>
                </div>
                <Skeleton className="h-5 w-20 rounded-full" />
              </div>

              <div className="p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-100 dark:border-zinc-800 space-y-2">
                <div className="flex items-center justify-between">
                  <Skeleton className="h-3 w-16 rounded-md" />
                  <Skeleton className="h-3 w-24 rounded-md" />
                </div>
                <div className="flex items-center justify-between">
                  <Skeleton className="h-3 w-20 rounded-md" />
                  <Skeleton className="h-3 w-12 rounded-md" />
                </div>
              </div>

              <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
                <Skeleton className="h-3 w-12 rounded-md" />
                <Skeleton className="h-7 w-14 rounded-lg" />
              </div>
            </CardBody>
          </Card>
        ))}
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="w-full">
        {emptyContent || (
          <div className="p-8 text-center text-xs text-meraki-muted">
            No records found.
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={gridClassName}>
      {data.map((item) => {
        // If consumer provided a custom renderCard function, use it
        if (renderCard) {
          return (
            <React.Fragment key={rowKey(item)}>
              {renderCard(item)}
            </React.Fragment>
          );
        }

        // Otherwise use the unified standard HeroUI Card Config
        if (cardConfig) {
          const cfg = cardConfig(item);
          return (
            <Card
              key={rowKey(item)}
              shadow="sm"
              className="border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 rounded-2xl hover:shadow-md hover:border-zinc-300 dark:hover:border-zinc-700 transition-all duration-200 overflow-hidden"
            >
              {/* Header: Avatar, Title, Subtitle, Badge & 3-Dots Dropdown */}
              <div className="p-4 pb-3 flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar
                    src={cfg.avatarUrl}
                    name={cfg.avatarText || cfg.title.charAt(0)}
                    size="md"
                    className="bg-meraki-teal/15 text-meraki-teal dark:bg-meraki-teal/20 font-bold text-sm shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <h3
                      className="font-bold text-sm text-zinc-900 dark:text-white truncate font-heading leading-snug"
                      title={cfg.title}
                    >
                      {cfg.title}
                    </h3>
                    {cfg.subtitle && (
                      <p
                        className="text-[11px] font-mono text-zinc-500 font-medium truncate"
                        title={cfg.subtitle}
                      >
                        {cfg.subtitle}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {cfg.badge && (
                    <Chip
                      size="sm"
                      variant="flat"
                      color={cfg.badge.color || "default"}
                      className="text-[11px] font-semibold"
                    >
                      {cfg.badge.label}
                    </Chip>
                  )}

                  {/* Standard 3-Dots Actions Menu */}
                  {cfg.actions && (
                    <Dropdown placement="bottom-end">
                      <DropdownTrigger>
                        <Button
                          isIconOnly
                          size="sm"
                          variant="light"
                          aria-label="Card Actions"
                          className="w-8 h-8 min-w-8 text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 rounded-lg"
                        >
                          <MoreVertical size={16} />
                        </Button>
                      </DropdownTrigger>
                      <DropdownMenu aria-label="Actions">
                        <DropdownSection aria-label="Action list">
                          {cfg.actions.onEdit ? (
                            <DropdownItem
                              key="edit"
                              startContent={<Pencil size={14} className="text-zinc-500" />}
                              onPress={cfg.actions.onEdit}
                            >
                              {cfg.actions.editLabel || "Edit"}
                            </DropdownItem>
                          ) : null}
                          {cfg.actions.onCreateNew ? (
                            <DropdownItem
                              key="new"
                              startContent={<Plus size={14} className="text-zinc-500" />}
                              onPress={cfg.actions.onCreateNew}
                            >
                              {cfg.actions.createLabel || "Create New"}
                            </DropdownItem>
                          ) : null}
                          {cfg.actions.onDelete ? (
                            <DropdownItem
                              key="delete"
                              color="danger"
                              className="text-danger"
                              startContent={<Trash2 size={14} />}
                              onPress={cfg.actions.onDelete}
                            >
                              {cfg.actions.deleteLabel || "Delete"}
                            </DropdownItem>
                          ) : null}
                        </DropdownSection>
                        {cfg.actions.customActions && cfg.actions.customActions.length > 0 ? (
                          <DropdownSection items={cfg.actions.customActions} aria-label="Custom Actions">
                            {(act) => (
                              <DropdownItem
                                key={act.key}
                                color={act.color}
                                className={act.className}
                                startContent={act.icon}
                                onPress={act.onPress}
                              >
                                {act.label}
                              </DropdownItem>
                            )}
                          </DropdownSection>
                        ) : null}
                      </DropdownMenu>
                    </Dropdown>
                  )}
                </div>
              </div>

              {/* Elevated Mini Stats Tile (e.g. Fee Plan & Attendance) */}
              {cfg.stats && (
                <div className="px-4 pb-3">
                  <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-100 dark:border-zinc-800/80">
                    <div>
                      <span className="text-[10px] font-bold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider block">
                        {cfg.stats.left.label}
                      </span>
                      <span className="text-xs font-bold text-zinc-900 dark:text-zinc-100 block mt-0.5">
                        {cfg.stats.left.value}
                      </span>
                      {cfg.stats.left.subValue && (
                        <span className="text-[10px] font-mono text-zinc-600 dark:text-zinc-400 block">
                          {cfg.stats.left.subValue}
                        </span>
                      )}
                    </div>

                    <div className="border-l border-zinc-200/80 dark:border-zinc-700/80 pl-3 flex flex-col justify-between">
                      <span className="text-[10px] font-bold text-zinc-600 dark:text-zinc-400 uppercase tracking-wider block">
                        {cfg.stats.right.label}
                      </span>
                      <div className="flex items-baseline gap-1 mt-0.5">
                        <span
                          className={`text-base font-black font-mono leading-none ${
                            cfg.stats.right.isGood !== false
                              ? "text-emerald-600 dark:text-emerald-400"
                              : "text-rose-600 dark:text-rose-400"
                          }`}
                        >
                          {cfg.stats.right.value}
                        </span>
                        {cfg.stats.right.caption && (
                          <span className="text-[10px] text-zinc-600 dark:text-zinc-400 font-medium">
                            {cfg.stats.right.caption}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Details List */}
              {cfg.details && cfg.details.length > 0 && (
                <div className="px-4 pb-3 space-y-2 text-xs">
                  {cfg.details.map((detail, dIdx) => {
                    const IconComp = detail.icon;
                    return (
                      <div
                        key={`card-detail-${dIdx}`}
                        className="flex items-center justify-between text-zinc-600 dark:text-zinc-400"
                      >
                        <span className="flex items-center gap-1.5 text-zinc-600 dark:text-zinc-400 text-[11px] truncate max-w-[110px]">
                          {IconComp && <IconComp size={12} className="text-zinc-600 dark:text-zinc-400 shrink-0" />}
                          {detail.label}
                        </span>
                        <span className="font-mono text-zinc-800 dark:text-zinc-200 text-xs font-medium truncate max-w-[170px]">
                          {detail.value}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Custom Body (e.g. interactive toggles, inputs, custom controls) */}
              {cfg.customBody && (
                <div className="px-4 pb-3">
                  {cfg.customBody}
                </div>
              )}

              {/* Bottom Bar */}
              {cfg.footer && (
                <div className="px-4 py-2.5 bg-zinc-50/60 dark:bg-zinc-800/40 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between text-[11px] text-zinc-500 font-mono">
                  <span>{cfg.footer.left || ""}</span>
                  {cfg.footer.left && cfg.footer.right && <span className="text-zinc-400">•</span>}
                  <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                    {cfg.footer.right || ""}
                  </span>
                </div>
              )}
            </Card>
          );
        }

        return null;
      })}
    </div>
  );
}
