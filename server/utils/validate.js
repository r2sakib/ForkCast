// utils/validate.js
// Small helpers that every route uses to read the request safely.

// A trimmed string, or "" when the value is missing or not a string
function text(value) {
  return typeof value === "string" ? value.trim() : "";
}

// "12" -> 12. Anything that is not a whole number above 0 -> null
function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

module.exports = { text, parseId, EMAIL_PATTERN };
