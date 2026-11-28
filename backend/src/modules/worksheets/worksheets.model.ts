/**
 * Worksheets Domain Model
 * Encapsulates practice worksheet items, solution keys, and file path utilities.
 */

export interface WorksheetEntity {
  id: number;
  className: string;
  chapter: string;
  title: string;
  fileUrl?: string | null;
  fileSize?: string | null;
  createdAt?: string | Date;
}

export function formatWorksheetItem(raw: any): WorksheetEntity {
  return {
    id: raw.id,
    className: raw.className || raw.class_name,
    chapter: raw.chapter,
    title: raw.title,
    fileUrl: raw.fileUrl || raw.file_url || null,
    fileSize: raw.fileSize || raw.file_size || null,
    createdAt: raw.createdAt || raw.created_at,
  };
}
