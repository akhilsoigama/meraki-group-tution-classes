export interface ParsedDoubtQuestion {
  chapter: string;
  pageRef: string;
  isUrgent: boolean;
  cleanQuestion: string;
}

export const DOUBT_SUBJECT_FILTERS = [
  "ALL",
  "Mathematics",
  "Science",
  "Social Science",
  "English",
] as const;

export type DoubtSubjectFilter = (typeof DOUBT_SUBJECT_FILTERS)[number];

/**
 * Extracts structured tags ([Chapter], [Ref: ...], [URGENT]) stored in question text
 * while safely preserving legacy plain-text questions.
 */
export function parseDoubtQuestion(
  rawQuestion?: string | null,
  fallbackChapter?: string | null
): ParsedDoubtQuestion {
  const original = (rawQuestion || "").trim();
  let remaining = original;
  let chapter = (fallbackChapter || "").trim();
  let pageRef = "";
  let isUrgent = false;

  // Consume leading bracketed metadata tags in any order
  const leadingTagRegex = /^\s*\[([^\]]+)\]\s*/;
  let guard = 0;
  while (guard < 5) {
    const match = remaining.match(leadingTagRegex);
    if (!match) break;

    const tagContent = match[1].trim();
    const upperTag = tagContent.toUpperCase();

    if (upperTag.includes("URGENT")) {
      isUrgent = true;
    } else if (upperTag.startsWith("REF:")) {
      pageRef = tagContent.slice(4).trim();
    } else if (!chapter) {
      chapter = tagContent;
    }

    remaining = remaining.slice(match[0].length);
    guard += 1;
  }

  return {
    chapter,
    pageRef,
    isUrgent,
    cleanQuestion: remaining.trim() || original,
  };
}
