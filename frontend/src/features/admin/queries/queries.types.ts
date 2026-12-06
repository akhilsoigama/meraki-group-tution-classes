export interface AdminQueryItem {
  id: number | string;
  studentName?: string;
  rollNo?: string;
  className?: string;
  subject: string;
  chapter?: string;
  question: string;
  status: "PENDING" | "RESOLVED" | string;
  reply?: string | null;
  replyAttachmentUrl?: string | null;
  createdAt?: string;
  submittedAt?: string;
  resolvedAt?: string;
}

export type AdminQueryFilterStatus = "ALL" | "PENDING" | "RESOLVED";

export interface ResolveQueryDTO {
  queryId: number;
  reply?: string;
  replyAttachmentUrl?: string;
}
