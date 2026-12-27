// Mirrors the API's rules so people see problems before they submit.
export const validateUsername = (value) => (/^[\p{L}\p{N}_.-]{3,32}$/u.test(value.trim()) ? "" : "Use 3 to 32 letters, numbers, dots, dashes or underscores. No spaces.");

export const validateEmail = (value) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) ? "" : "Enter an email address like name@example.com.");

export const validatePassword = (value) => {
  if (value.length < 8) return "Use at least 8 characters.";
  return new TextEncoder().encode(value).length > 72 ? "This password is too long. Use 72 characters or fewer." : "";
};

export const validateJobUrl = (value) => {
  if (!value.trim()) return "";
  try {
    return ["http:", "https:"].includes(new URL(value.trim()).protocol) ? "" : "The link must start with http:// or https://.";
  } catch {
    return "Paste the full link, including https://.";
  }
};
