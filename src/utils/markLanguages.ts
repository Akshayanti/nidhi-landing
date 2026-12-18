/**
 * Splits a sentence at the words it quotes from another language, so the page
 * can mark each one with its `lang` and a screen reader says it in that
 * language's voice (WCAG 3.1.2, #1051, #1052). The text itself is never
 * changed: the pieces joined together are the sentence again. A quoted word
 * counts only as whole words, so a short one is never marked inside a longer
 * word.
 */
export interface QuotedWords {
  /** The language the words are in, as a BCP 47 tag ("en", "hi", "ar"). */
  lang: string;
  /** The words, written exactly as in the text. */
  words: readonly string[];
}

export interface TextPiece {
  text: string;
  /** The language of a quoted piece; absent for the sentence's own words. */
  lang?: string;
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

export function markLanguages(text: string, quoted: readonly QuotedWords[] = []): TextPiece[] {
  // Longest first, so a phrase that contains another is taken whole; the
  // first rule to name a phrase gives it its language.
  const langOf = new Map<string, string>();
  for (const q of quoted) for (const w of q.words) if (w && !langOf.has(w)) langOf.set(w, q.lang);
  const wanted = [...langOf.keys()].sort((a, b) => b.length - a.length);
  const pieces: TextPiece[] = [];
  let done = 0;
  while (done < text.length) {
    let at = -1;
    let found = '';
    for (const phrase of wanted) {
      const i = findWhole(text, phrase, done);
      if (i !== -1 && (at === -1 || i < at)) { at = i; found = phrase; }
    }
    if (at === -1) { pieces.push({ text: text.slice(done) }); break; }
    if (at > done) pieces.push({ text: text.slice(done, at) });
    pieces.push({ text: found, lang: langOf.get(found) });
    done = at + found.length;
  }
  return pieces;
}
