export interface StudentQueryItem {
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
  resolution?: {
    teacherName: string;
    resolvedAt: string;
    answer: string;
  };
}

export interface CreateQueryFormData {
  subject: string;
  chapter?: string;
  question: string;
}

export interface SubmitQueryDTO {
  rollNo: string;
  className: string;
  subject: string;
  question: string;
  studentName?: string;
}

export type QueryFilterStatus = "ALL" | "PENDING" | "RESOLVED";
