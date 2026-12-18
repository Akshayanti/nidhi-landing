/**
 * Splits a translated sentence at the English names it quotes, so the page
 * can mark each one with lang="en" and a screen reader says it in an English
 * voice (WCAG 3.1.2, #1051). The text itself is never changed: the pieces
 * joined together are the sentence again.
 */
export interface TextPiece {
  text: string;
  /** True for a quoted English name inside a sentence in another language. */
  english: boolean;
}

export function markEnglish(text: string, phrases: readonly string[] = []): TextPiece[] {
  // Longest first, so a name that contains another is taken whole.
  const wanted = [...new Set(phrases.filter(Boolean))].sort((a, b) => b.length - a.length);
  const pieces: TextPiece[] = [];
  let rest = text;
  while (rest) {
    let at = -1;
    let found = '';
    for (const phrase of wanted) {
      const i = rest.indexOf(phrase);
      if (i !== -1 && (at === -1 || i < at)) { at = i; found = phrase; }
    }
    if (at === -1) { pieces.push({ text: rest, english: false }); break; }
    if (at > 0) pieces.push({ text: rest.slice(0, at), english: false });
    pieces.push({ text: found, english: true });
    rest = rest.slice(at + found.length);
  }
  return pieces;
}
