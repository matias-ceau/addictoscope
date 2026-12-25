/**
 * Truth of the frozen set (data/anonymized/jeu-fige), tested in
 * tests/frozen-lib.test.ts. The annotated source of a document is aligned
 * with the text the app reads from it, so that every mark is scored where it
 * stands, even when the OCR misread it.
 */
import { foldChars } from "../src/pii/detect";
import type { IdentifierType, Span } from "./eval-lib";

export interface Mark extends Span {
  kind: "identifier" | "keep" | "neutral";
  /** Category letter of an identifier, "" otherwise. */
  code: string;
  value: string;
}

/** Same marks as scripts/make_frozen_set.py. */
const MARK = /\{([a-z]):([^{}]*)\}|\[([^[\]]*)\]|<([^<>{}]*)>/g;

export function parseSource(source: string): { text: string; marks: Mark[] } {
  let text = "";
  let last = 0;
  const marks: Mark[] = [];
  for (const m of source.matchAll(MARK)) {
    text += source.slice(last, m.index);
    const value = m[2] ?? m[3] ?? m[4];
    const kind = m[1] ? "identifier" : m[3] !== undefined ? "keep" : "neutral";
    marks.push({ kind, code: m[1] ?? "", value, start: text.length, end: text.length + value.length });
    text += value;
    last = m.index + m[0].length;
  }
  return { text: text + source.slice(last), marks };
}

const BY_CODE: Record<string, IdentifierType> = {
  n: "Nom de famille",
  p: "Prénom",
  d: "Date de naissance",
  t: "Téléphone",
  m: "E-mail",
  a: "Adresse",
  c: "Commune",
  e: "Autre (employeur)",
  s: "Association",
  x: "Surnom ou plaque",
};
/** Numbers whose shape does not tell what they are; the set is frozen. */
const NUMBERS: Record<string, IdentifierType> = {
  "900417733": "IPP",
  "10099912345": "N° professionnel (RPPS, ADELI)",
  "10099967890": "N° professionnel (RPPS, ADELI)",
  "149900817": "N° professionnel (RPPS, ADELI)",
};
export function markType(mark: Mark): IdentifierType {
  if (mark.code === "i" && NUMBERS[mark.value]) return NUMBERS[mark.value];
  if (mark.code === "i") return mark.value.replace(/\s/g, "").length === 15 ? "NIR" : "N° de dossier ou de séjour";
  return BY_CODE[mark.code];
}

function letters(text: string): { chars: string[]; at: number[] } {
  const folded = foldChars(text).toLowerCase();
  const chars: string[] = [];
  const at: number[] = [];
  for (let i = 0; i < folded.length; i++) {
    if (!/[\p{L}\p{N}@]/u.test(folded[i])) continue;
    chars.push(folded[i]);
    at.push(i);
  }
  return { chars, at };
}

/**
 * Global alignment (Needleman-Wunsch) of the letters and digits of two texts.
 * Returns, for each index of `a`, the index of `b` it stands for, or -1.
 */
export function align(a: string, b: string): Int32Array {
  const x = letters(a);
  const y = letters(b);
  const [n, m] = [x.chars.length, y.chars.length];
  const step = new Uint8Array((n + 1) * (m + 1)); // 0 diagonal, 1 skip in a, 2 skip in b
  let prev = Int32Array.from({ length: m + 1 }, (_, j) => -j);
  for (let j = 1; j <= m; j++) step[j] = 2;
  for (let i = 1; i <= n; i++) {
    const row = new Int32Array(m + 1);
    row[0] = -i;
    step[i * (m + 1)] = 1;
    for (let j = 1; j <= m; j++) {
      const diagonal = prev[j - 1] + (x.chars[i - 1] === y.chars[j - 1] ? 2 : -1);
      const up = prev[j] - 1;
      const left = row[j - 1] - 1;
      row[j] = Math.max(diagonal, up, left);
      step[i * (m + 1) + j] = row[j] === diagonal ? 0 : row[j] === up ? 1 : 2;
    }
    prev = row;
  }
  const out = new Int32Array(a.length).fill(-1);
  for (let i = n, j = m; i > 0 && j > 0; ) {
    const s = step[i * (m + 1) + j];
    if (s === 0) out[x.at[--i]] = y.at[--j];
    else if (s === 1) i--;
    else j--;
  }
  return out;
}

/** Where a mark stands in the text read; null when under half its letters are there. */
export function locate(mark: Span, source: string, read: string, map: Int32Array): Span | null {
  const a = foldChars(source).toLowerCase();
  const b = foldChars(read).toLowerCase();
  const found: number[] = [];
  let total = 0;
  let same = 0;
  for (let i = mark.start; i < mark.end; i++) {
    if (!/[\p{L}\p{N}@]/u.test(a[i])) continue;
    total++;
    if (map[i] < 0) continue;
    found.push(map[i]);
    if (a[i] === b[map[i]]) same++;
  }
  return total && same * 2 >= total ? { start: found[0], end: found[found.length - 1] + 1 } : null;
}
