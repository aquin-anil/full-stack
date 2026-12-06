export const FIELD_LIMITS = {
  idPattern: /^[a-zA-Z0-9_-]+$/,
  idMaxLength: 128,
  displayNameMaxLength: 120,
  courseTitleMaxLength: 160,
  courseSubtitleMaxLength: 260,
  courseDescriptionMaxLength: 2000,
  lessonTitleMaxLength: 180,
  lessonSummaryMaxLength: 500,
  noteMaxLength: 6000,
  projectNotesMaxLength: 2000,
  urlMaxLength: 400,
  announcementBodyMaxLength: 2000,
  playgroundCodeMaxLength: 20000,
  codeLineCheckMax: 8000,
} as const;

export function isValidFirestoreId(id: string): boolean {
  return (
    typeof id === 'string' &&
    id.length >= 1 &&
    id.length <= FIELD_LIMITS.idMaxLength &&
    FIELD_LIMITS.idPattern.test(id)
  );
}

export function sanitizeBoundedString(value: string, maxLength: number): string {
  return value.trim().slice(0, maxLength);
}

export function isSafeHttpUrl(rawUrl: string): boolean {
  if (!rawUrl.trim()) return true;
  try {
    const parsed = new URL(rawUrl.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function validateProjectSubmissionInput(input: {
  repoUrl: string;
  liveUrl: string;
  notes: string;
  requireContent?: boolean;
}): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (
    input.requireContent &&
    !input.repoUrl.trim() &&
    !input.liveUrl.trim() &&
    !input.notes.trim()
  ) {
    errors.push(
      'Please add a repository URL, live preview URL, or implementation summary before submitting.'
    );
  }
  if (input.repoUrl.trim() && !isSafeHttpUrl(input.repoUrl)) {
    errors.push('Repository URL must start with http:// or https://.');
  }
  if (input.liveUrl.trim() && !isSafeHttpUrl(input.liveUrl)) {
    errors.push('Live preview URL must start with http:// or https://.');
  }
  if (input.repoUrl.length > FIELD_LIMITS.urlMaxLength) {
    errors.push(`Repository URL exceeds ${FIELD_LIMITS.urlMaxLength} characters.`);
  }
  if (input.liveUrl.length > FIELD_LIMITS.urlMaxLength) {
    errors.push(`Live URL exceeds ${FIELD_LIMITS.urlMaxLength} characters.`);
  }
  if (input.notes.length > FIELD_LIMITS.projectNotesMaxLength) {
    errors.push(`Notes exceed ${FIELD_LIMITS.projectNotesMaxLength} characters.`);
  }
  return { valid: errors.length === 0, errors };
}
