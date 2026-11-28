export type AnnouncementType = "HOLIDAY" | "CELEBRATION" | "GENERAL" | "EXAM_ALERT";

export interface AnnouncementItem {
  id: number | string;
  title: string;
  message?: string;
  type?: AnnouncementType | string;
  imageUrl?: string | null;
  createdAt?: string;
  date?: string;
  target?: string;
  author?: string;
}

export interface CreateAnnouncementDTO {
  title: string;
  message: string;
  type: AnnouncementType;
  imageUrl?: string;
}
