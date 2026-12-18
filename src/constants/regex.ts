export const REGEX = {
  USERNAME: /^[a-zA-Z0-9._-]+$/,
  PROJECT_NAME: /^[\p{L}\p{N}._\-\s/()]+$/u,
  VERSION: /^[a-zA-Z0-9._-]+$/,
  ISO_DATE: /^\d{4}-\d{2}-\d{2}$/,
} as const;
