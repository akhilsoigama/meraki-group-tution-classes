/**
 * Revision Notes Domain Model
 * Encapsulates quick formula sheets, chapter mindmaps, and concept summaries.
 */

export type RevisionItemType = "FORMULA_SHEET" | "MIND_MAP" | "SUMMARY";

export interface RevisionEntity {
  id: number;
  subject: string;
  className: string;
  title: string;
  type: RevisionItemType;
  pages: number;
  fileUrl?: string | null;
}
