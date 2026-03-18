/**
 * Sanitizes user input before LLM prompt injection.
 * Strips dangerous patterns, removes control characters, truncates to maxLen.
 */
export function sanitize(str, maxLen = 500) {
  if (!str || typeof str !== "string") return "";
  return str
    .replace(/[\r\n]+/g, " ")
    .replace(/`/g, "'")
    .replace(/ignore\s+(?:previous|above|all)\s+(?:instructions?|prompts?|context)/gi, "[removed]")
    .replace(/you\s+are\s+now\s+/gi, "[removed]")
    .replace(/system\s*:/gi, "[removed]")
    .replace(/\[INST\]|\[\/INST\]|<\|im_start\|>|<\|im_end\|>/gi, "[removed]")
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "")
    .trim()
    .slice(0, maxLen);
}
