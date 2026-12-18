export const MAX_DISH_DESCRIPTION_WORDS = 50;

/**
 * Strips any stored portion-size prefix such as "(Serves 2)" or "[Serves: 2]"
 * before counting or validating words in a dish description.
 */
export function stripDishServesPrefix(description: string): string {
  return String(description || "")
    .replace(/^\(Serves\s*[1-4]\)\s*/i, "")
    .replace(/^\[Serves:\s*[1-4]\]\s*/i, "")
    .trim();
}

/** Counts whitespace-delimited words in a dish description (excluding any serves prefix). */
export function countDishDescriptionWords(description: string): number {
  const clean = stripDishServesPrefix(description);
  return clean ? clean.split(/\s+/).filter(Boolean).length : 0;
}
