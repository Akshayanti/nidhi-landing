/**
 * Splits a translated sentence at the English names it quotes, so the page
 * can mark each one with lang="en" and a screen reader says it in an English
 * voice (WCAG 3.1.2, #1051). The text itself is never changed: the pieces
 * joined together are the sentence again. A name counts only as whole words,
 * so a short one is never marked inside a longer word.
 */
export interface TextPiece {
  text: string;
  /** True for a quoted English name inside a sentence in another language. */
  english: boolean;
}

/** A letter, a mark that belongs to one, or a digit, in any script. */
const WORD = /[\p{L}\p{M}\p{N}]/u;

/** Where `phrase` next stands as whole words in `text`, from `from` on; -1 if nowhere. */
function findWhole(text: string, phrase: string, from: number): number {
  for (let i = text.indexOf(phrase, from); i !== -1; i = text.indexOf(phrase, i + 1)) {
    const before = [...text.slice(0, i)].pop() ?? '';
    const after = [...text.slice(i + phrase.length)][0] ?? '';
    // "we" is not marked inside "newsletteru": a name counts only as whole words.
    if (!WORD.test(before) && !WORD.test(after)) return i;
  }
  return -1;
}

export function markEnglish(text: string, phrases: readonly string[] = []): TextPiece[] {
  // Longest first, so a name that contains another is taken whole.
  const wanted = [...new Set(phrases.filter(Boolean))].sort((a, b) => b.length - a.length);
  const pieces: TextPiece[] = [];
  let done = 0;
  while (done < text.length) {
    let at = -1;
    let found = '';
    for (const phrase of wanted) {
      const i = findWhole(text, phrase, done);
      if (i !== -1 && (at === -1 || i < at)) { at = i; found = phrase; }
    }
    if (at === -1) { pieces.push({ text: text.slice(done), english: false }); break; }
    if (at > done) pieces.push({ text: text.slice(done, at), english: false });
    pieces.push({ text: found, english: true });
    done = at + found.length;
  }
  return pieces;
}
