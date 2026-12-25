/** Pure helpers of eval-pseudonymisation.ts, tested in tests/eval-lib.test.ts. */
import { foldChars } from "../src/pii/detect";

export const TYPES = ["Nom de famille", "Prénom", "Date de naissance", "IPP", "NIR", "N° de dossier ou de séjour", "N° professionnel (RPPS, ADELI)", "Téléphone", "E-mail", "Adresse", "Commune", "Autre (employeur)", "Association", "Surnom ou plaque"] as const;
export type IdentifierType = (typeof TYPES)[number];

/** What ground_truth.json does not say and the shape does not tell. */
const BY_HAND: Record<string, IdentifierType> = {
  JEROME: "Prénom",
  "Médivia": "Autre (employeur)",
  "Les Mouettes": "Adresse",
};

/**
 * ground_truth.json lists bare values: their type is read from their shape.
 * Surnames are written there in capitals and first names in lower case,
 * except first names planted a second time in capitals ("Gérard", "GERARD").
 */
export function identifierType(value: string, siblings: string[]): IdentifierType {
  if (BY_HAND[value]) return BY_HAND[value];
  if (value.includes("@")) return "E-mail";
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(value)) return "Date de naissance";
  if (/^[1278] \d{2} \d{2} /.test(value)) return "NIR";
  if (/^0\d( \d{2}){4}$/.test(value)) return "Téléphone";
  if (/^0\d{9}$/.test(value)) return "IPP";
  if (/^\d+ \p{L}|^r[ée]sidence /iu.test(value)) return "Adresse";
  if (/\d/.test(value)) return "N° de dossier ou de séjour";
  if (value !== value.toUpperCase()) return "Prénom";
  const folded = foldChars(value).toUpperCase();
  return siblings.some((s) => s !== s.toUpperCase() && foldChars(s).toUpperCase() === folded) ? "Prénom" : "Nom de famille";
}

export interface Span {
  start: number;
  end: number;
}

/**
 * The words of `span` that no span of `by` covers, joined; "" when all are.
 * A word counts as soon as one of its letters or digits is outside, single
 * characters aside (an initial, a stray dash).
 */
export function uncovered(text: string, span: Span, by: Span[]): string {
  const left: string[] = [];
  for (const m of text.slice(span.start, span.end).matchAll(/[\p{L}\p{N}]+/gu)) {
    const start = span.start + m.index;
    const word = m[0];
    const open = [...word].some((_, i) => !by.some((b) => b.start <= start + i && start + i < b.end));
    if (open && word.length > 1) left.push(word);
  }
  return left.join(" ");
}

/**
 * Masked text that is no identifier, judged by reading the full list of the
 * report (category|words). The rest of that list is a real place, a phone
 * number or a name that ground_truth.json does not mention.
 */
const WRONGLY_MASKED = new Set([
  "PERSONNE|Noël", // the holiday
  "PERSONNE|Noel",
  "PERSONNE|Iris", // a hospital pavilion, taken for a person
  "PERSONNE|Pte", // "patiente"
  "PERSONNE|pte",
  "PERSONNE|Prénom", // a form label
  "PERSONNE|Finnegan", // a clinical score
  "PERSONNE|Prochaska", // the stages of change
  "SOIGNANT|PPC", // the breathing device
  "SOIGNANT|urgences",
  "ETABLISSEMENT|CMP et CSAPA",
  "ETABLISSEMENT|CMP Dr",
  "ADRESSE|résidence de", // "résidence de Manon chez sa mère"
  "ADRESSE|Bail au seul",
  "ADRESSE|115 place réservée Elle abord refusé",
  "ADRESSE|2019 rue de 2019 2021 tente",
  "NAISSANCE|28 01 2021", // "arrêt de la cocaïne le 28/01/2021"
]);
export const wronglyMasked = (category: string, words: string) => WRONGLY_MASKED.has(`${category}|${words}`);

/** "99,9 %": rounded down, so that 100 % means every one. */
export const percent = (n: number, d: number) => (d ? `${(Math.floor((1000 * n) / d) / 10).toFixed(1).replace(".", ",")} %` : "–");
