// scripts/validators.js
export const patterns = {
  title: /^\S(?:.*\S)?$/,                                // no leading/trailing spaces
  date: /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/, // YYYY-MM-DD
  duration: /^(0|[1-9]\d*)(\.\d{1,2})?$/,                // number, up to 2 decimals
  tag: /^[A-Za-z]+(?:[ -][A-Za-z]+)*$/,                  // letters, spaces, hyphens
  duplicateWord: /\b(\w+)\s+\1\b/i                        // advanced: back-reference
};

export function validateTitle(value) {
  if (!patterns.title.test(value)) return "No leading or trailing spaces.";
  if (patterns.duplicateWord.test(value)) return "Duplicate word detected; please revise.";
  return "";
}

export function validateDate(value) {
  if (!patterns.date.test(value)) return "Expected format: YYYY-MM-DD.";
  const d = new Date(value + "T00:00:00");
  if (Number.isNaN(d.getTime())) return "Invalid date.";
  return "";
}

export function validateDuration(value) {
  if (!patterns.duration.test(value)) return "Enter a whole number or up to 2 decimals.";
  const n = Number(value);
  if (n <= 0) return "Duration must be greater than 0.";
  return "";
}

export function validateTag(value) {
  if (!value) return "";
  if (!patterns.tag.test(value)) return "Only letters, spaces, and hyphens are allowed.";
  return "";
}
