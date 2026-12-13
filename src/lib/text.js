// Experience descriptions are stored as one string: either a single plain
// sentence, or a block of "- point" lines. These helpers let components render
// real bullet lists instead of dashes inside a paragraph.

// True when the text is a list of points rather than one sentence.
export function isBulleted(text) {
  return Boolean(text && (text.includes('\n') || /^\s*[-•]\s/m.test(text)));
}

// The points themselves, with the leading dashes stripped.
export function descriptionPoints(text) {
  if (!text) return [];
  return text
    .split('\n')
    .map((line) => line.trim().replace(/^[-•]\s*/, ''))
    .filter(Boolean);
}
