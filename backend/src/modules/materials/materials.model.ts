/**
 * Materials Domain Model
 * Encapsulates study materials, revision formula sheets, and solved papers.
 */

export type MaterialType = "WORKSHEET" | "SOLUTION" | "NOTES" | "DOUBT";

export interface MaterialEntity {
  id: number;
  title: string;
  subject: string;
  batch: string;
  fileUrl: string;
  type: MaterialType;
  hasUnsolvedQues?: boolean | null;
  createdAt?: string | Date;
}
