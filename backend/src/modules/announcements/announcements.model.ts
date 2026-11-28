export type AnnouncementType = "HOLIDAY" | "CELEBRATION" | "GENERAL" | "EXAM_ALERT";

export interface AnnouncementEntity {
  id: number;
  title: string;
  message: string;
  type: AnnouncementType;
  imageUrl?: string | null;
  createdAt?: string | Date;
}
