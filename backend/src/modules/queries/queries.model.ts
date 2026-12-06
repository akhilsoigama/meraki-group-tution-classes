/**
 * Queries Domain Model
 * Encapsulates student doubt tickets, subject queries, and teacher resolutions.
 */

export type QueryStatus = "PENDING" | "RESOLVED";

export interface StudentQueryEntity {
  id: number;
  studentName: string;
  rollNo: string;
  className: string;
  subject: string;
  question: string;
  status: QueryStatus;
  reply?: string | null;
  replyAttachmentUrl?: string | null;
  createdAt: string;
}
