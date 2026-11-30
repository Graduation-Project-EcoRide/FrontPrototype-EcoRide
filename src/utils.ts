/**
 * First letter of each space-separated part of `name`, optionally limited to the
 * first `maxParts` parts. Behavior intentionally matches the three inline
 * expressions it replaced: an empty part contributes nothing, and with no
 * `maxParts` every part counts (so a three-word name gives three letters).
 */
export function getInitials(name: string, maxParts?: number): string {
  const letters = name.split(" ").map((part) => part[0]);
  return (maxParts === undefined ? letters : letters.slice(0, maxParts)).join("");
}

/** English or Arabic text, by the current language (replaced by a language context in Phase 2D). */
export const tr = (rtl: boolean, en: string, ar: string) => (rtl ? ar : en);
