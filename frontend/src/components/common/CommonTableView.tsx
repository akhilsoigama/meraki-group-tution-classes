import React from "react";
import {
  Table,
  TableHeader,
  TableColumn,
  TableBody,
  TableRow,
  TableCell,
  Skeleton,
  Button,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
  DropdownSection,
} from "@heroui/react";
import { MoreVertical, Pencil, Plus, Trash2 } from "lucide-react";

export interface TableColumnConfig<T> {
  key: string;
  label: string;
  align?: "start" | "center" | "end" | "left" | "right";
  renderCell?: (item: T) => React.ReactNode;
  render?: (item: T) => React.ReactNode;
}

export interface TableRowActions {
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
}

export interface CommonTableViewProps<T> {
  columns: any[];
  data: T[];
  isLoading?: boolean;
  emptyContent?: React.ReactNode;
  emptyMessage?: string;
  emptyTitle?: string;
  rowKey?: (item: T) => string | number;
  keyExtractor?: (item: T, index?: number) => string | number;
  skeletonRows?: number;
  ariaLabel?: string;
  rowActions?: (item: T) => TableRowActions;
  rowClassName?: (item: T) => string;
  minWidth?: string;
}

export function CommonTableView<T>({
  columns,
  data,
  isLoading = false,
  emptyContent,
  emptyMessage,
  rowKey,
  keyExtractor,
  skeletonRows = 5,
  ariaLabel = "Data Table",
  rowActions,
  rowClassName,
  minWidth = "min-w-[950px]",
}: CommonTableViewProps<T>) {
  const getKey = (item: T, idx: number) => {
    if (keyExtractor) return keyExtractor(item, idx);
    if (rowKey) return rowKey(item);
    return (item as any)?.id ? String((item as any).id) : String(idx);
  };

  const getAlignClass = (align?: string) => {
    if (align === "end" || align === "right") return "text-right";
    if (align === "center") return "text-center";
    return "text-left";
  };

  if (isLoading) {
    return (
      <div className="bg-meraki-surface dark:bg-zinc-900 rounded-2xl border border-meraki-border dark:border-zinc-800 overflow-hidden shadow-2xs">
        <div className="overflow-x-auto">
          <table className={`w-full ${minWidth} text-left text-xs`}>
            <thead className="bg-meraki-bg dark:bg-zinc-800/50 border-b border-meraki-border dark:border-zinc-800 text-meraki-muted uppercase font-bold text-[10px] tracking-wider font-heading">
              <tr>
                {columns.map((col) => (
                  <th
                    key={col.key}
                    className={`py-4 px-5 whitespace-nowrap ${getAlignClass(col.align)}`}
                  >
                    {col.label}
                  </th>
                ))}
                {rowActions && (
                  <th className="py-4 px-5 whitespace-nowrap text-right">Actions</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-meraki-border/10 dark:divide-zinc-800/80">
              {Array.from({ length: skeletonRows }).map((_, rIdx) => (
                <tr key={`tbl-skel-row-${rIdx}`}>
                  {columns.map((col, cIdx) => (
                    <td
                      key={`tbl-skel-cell-${rIdx}-${cIdx}`}
                      className={`py-3.5 px-5 ${getAlignClass(col.align)}`}
                    >
                      <Skeleton className="h-4 w-20 rounded-md" />
                    </td>
                  ))}
                  {rowActions && (
                    <td className="py-3.5 px-5 text-right">
                      <Skeleton className="h-8 w-8 rounded-lg ml-auto" />
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="w-full">
        {emptyContent || (
          <div className="p-8 text-center text-xs text-meraki-muted">
            {emptyMessage || "No records found."}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-meraki-surface dark:bg-zinc-900 rounded-2xl border border-meraki-border dark:border-zinc-800 overflow-hidden shadow-2xs">
      <div className="overflow-x-auto">
        <table className={`w-full ${minWidth} text-left text-xs`} aria-label={ariaLabel}>
          <thead className="bg-meraki-bg dark:bg-zinc-800/50 border-b border-meraki-border dark:border-zinc-800 text-meraki-muted uppercase font-bold text-[10px] tracking-wider font-heading">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`py-4 px-5 whitespace-nowrap ${getAlignClass(col.align)}`}
                >
                  {col.label}
                </th>
              ))}
              {rowActions && (
                <th className="py-4 px-5 whitespace-nowrap text-right">Actions</th>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-meraki-border/10 dark:divide-zinc-800/80">
            {data.map((item, idx) => (
              <tr
                key={getKey(item, idx)}
                className={`hover:bg-meraki-bg/50 dark:hover:bg-zinc-800/30 transition-colors ${
                  rowClassName ? rowClassName(item) : ""
                }`}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`py-3.5 px-5 whitespace-nowrap ${getAlignClass(col.align)}`}
                  >
                    {col.render
                      ? col.render(item)
                      : col.renderCell
                      ? col.renderCell(item)
                      : String((item as Record<string, unknown>)[col.key] ?? "—")}
                  </td>
                ))}

                {/* Built-in Standard 3-Dots Action Dropdown Menu */}
                {rowActions && (() => {
                  const actions = rowActions(item);
                  return (
                    <td className="py-3.5 px-5 whitespace-nowrap text-right">
                      <Dropdown placement="bottom-end">
                        <DropdownTrigger>
                          <Button
                            isIconOnly
                            size="sm"
                            variant="light"
                            aria-label="Row Actions"
                            className="w-8 h-8 min-w-8 text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 rounded-lg"
                          >
                            <MoreVertical size={16} />
                          </Button>
                        </DropdownTrigger>
                        <DropdownMenu aria-label="Actions">
                          <DropdownSection aria-label="Action list">
                            {actions.onEdit ? (
                              <DropdownItem
                                key="edit"
                                startContent={<Pencil size={14} className="text-zinc-500" />}
                                onPress={actions.onEdit}
                              >
                                {actions.editLabel || "Edit"}
                              </DropdownItem>
                            ) : null}
                            {actions.onCreateNew ? (
                              <DropdownItem
                                key="new"
                                startContent={<Plus size={14} className="text-zinc-500" />}
                                onPress={actions.onCreateNew}
                              >
                                {actions.createLabel || "Create New"}
                              </DropdownItem>
                            ) : null}
                            {actions.onDelete ? (
                              <DropdownItem
                                key="delete"
                                color="danger"
                                className="text-danger"
                                startContent={<Trash2 size={14} />}
                                onPress={actions.onDelete}
                              >
                                {actions.deleteLabel || "Delete"}
                              </DropdownItem>
                            ) : null}
                          </DropdownSection>
                          {actions.customActions && actions.customActions.length > 0 ? (
                            <DropdownSection items={actions.customActions} aria-label="Custom actions">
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
                    </td>
                  );
                })()}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default CommonTableView;
