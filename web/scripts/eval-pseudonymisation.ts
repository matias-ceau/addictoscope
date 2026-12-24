/**
 * Measure the local pseudonymisation on the fictional documents, against the
 * identifiers planted in them (data/anonymized/ground_truth.json).
 *
 * Same path as the app, without the human review: reading (text layer, or
 * PaddleOCR for a scan) -> detection -> redaction -> the redacted file is read
 * again. Each document is processed alone, so a name found in one document
 * does not help in the next. Nothing is sent anywhere.
 *
 * Run from web/ (after `npm ci`, which fetches the local models):
 *   npx vite-node scripts/eval-pseudonymisation.ts
 *
 * The rules were corrected on these very documents. --history also runs the
 * rules as they were just before each set of documents entered the repository
 * (needs the full git history):
 *   npx vite-node scripts/eval-pseudonymisation.ts --history
 *
 * Output: data/processed/pseudonymisation/resultats.json and rapport.md
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { AutoModelForTokenClassification, AutoTokenizer, env } from "@huggingface/transformers";

import { toPdf } from "../src/core/convert";
import { inputKind } from "../src/core/inputs";
import { OCR_ZOOM } from "../src/core/ocr";
import { paddleOcrPage } from "../src/core/paddle";
import { extractPageText, openPdf, pageSize, redactPdf, renderPageRgb, SCAN_TEXT_THRESHOLD } from "../src/core/pdf";
import type { Detection, PageText } from "../src/core/types";
import { findLeaks } from "../src/core/verify";
import { detectCorpus, foldChars } from "../src/pii/detect";
import { nerSpans, type NerSpan } from "../src/pii/ner";
import { GROUND_TRUTH, loadPaddle, PADDLE_INSTALLED, readSample } from "../tests/helpers";
import { identifierType, percent, TYPES, uncovered, wronglyMasked, type IdentifierType } from "./eval-lib";

const ROOT = resolve(__dirname, "../..");
const OUT = resolve(ROOT, "data/processed/pseudonymisation");

type Detect = typeof detectCorpus;

const FIRST_THREE = new Set(["alcool-depression", "cannabis-jeune", "opiaces-tso"]);

/** Document sets, with the last commit before each one entered the repository. */
const SETS: { title: string; member: (name: string) => boolean; before: string | null }[] = [
  { title: "Documents d'exemple (5)", member: (n) => !n.includes("/"), before: null },
  { title: "Trois premiers dossiers courts", member: (n) => FIRST_THREE.has(n.split("/")[1]) && n.startsWith("dossiers/"), before: "413dc8a^" },
  { title: "Onze dossiers courts suivants", member: (n) => n.startsWith("dossiers/") && !FIRST_THREE.has(n.split("/")[1]), before: "fd084af^" },
  { title: "Six dossiers longs", member: (n) => n.startsWith("dossiers-longs/"), before: "953436b^" },
];

if (!PADDLE_INSTALLED) throw new Error("PaddleOCR models missing: run npm ci");
const paddle = await loadPaddle();
env.localModelPath = resolve(__dirname, "../public/models") + "/";
env.allowRemoteModels = false;
const tokenizer = await AutoTokenizer.from_pretrained("Xenova/camembert-ner");
const model = await AutoModelForTokenClassification.from_pretrained("Xenova/camembert-ner", { dtype: "q8" });

async function readPages(bytes: Uint8Array, forceOcr: number[] = []): Promise<PageText[]> {
  const doc = openPdf(bytes);
  const pages: PageText[] = [];
  for (let i = 0; i < doc.countPages(); i++) {
    const text = extractPageText(doc, i);
    if (text.text.replace(/\s/g, "").length >= SCAN_TEXT_THRESHOLD && !forceOcr.includes(i)) pages.push(text);
    else {
      const { width, height } = pageSize(doc, i);
      pages.push(await paddleOcrPage(paddle, renderPageRgb(doc, i, OCR_ZOOM), i, width, height, OCR_ZOOM));
    }
  }
  return pages;
}

/** Whole-word occurrences of an identifier, whatever its case, accents and line breaks. */
function occurrences(text: string, id: string): { start: number; end: number }[] {
  const body = foldChars(id).split(/\s+/).map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("\\s+");
  return [...foldChars(text).matchAll(new RegExp(`(?<![\\p{L}\\p{N}])${body}(?![\\p{L}\\p{N}])`, "giu"))].map((m) => ({ start: m.index, end: m.index + m[0].length }));
}

const context = (text: string, start: number, end: number) => text.slice(Math.max(0, start - 40), end + 30).replace(/\s+/g, " ").trim();

interface Input {
  name: string;
  pdf: Uint8Array;
  pages: PageText[];
  ner: Record<number, NerSpan[]>;
  identifiers: { value: string; type: IdentifierType }[];
}

const inputs: Input[] = [];
for (const [name, planted] of Object.entries(GROUND_TRUTH)) {
  const raw = readSample(name);
  const pdf = toPdf(raw, inputKind(name, raw)!);
  const pages = await readPages(pdf);
  const ner: Record<number, NerSpan[]> = {};
  for (const p of pages) ner[p.page] = await nerSpans(p.text, tokenizer, model);
  // "Gérard" and "GERARD" are one identifier: matching ignores case and accents.
  const distinct = [...new Map(planted.map((v) => [foldChars(v).toUpperCase(), v])).values()];
  inputs.push({ name, pdf, pages, ner, identifiers: distinct.map((value) => ({ value, type: identifierType(value, planted) })) });
}

interface Extra { doc: string; category: string; source: string; text: string; context: string }
interface Miss { doc: string; type: IdentifierType; value: string; occurrences: number; missed: number; readableAfter: boolean; contexts: string[] }
interface Tally { identifiers: number; removed: number; occurrences: number; masked: number }
interface Result { byType: Record<string, Tally>; total: Tally; unreadable: { doc: string; value: string }[]; misses: Miss[]; extras: Extra[]; detections: number; leaks: number }

const tally = (): Tally => ({ identifiers: 0, removed: 0, occurrences: 0, masked: 0 });

async function evaluate(docs: Input[], detect: Detect, withModel: boolean): Promise<Result> {
  const r: Result = { byType: Object.fromEntries(TYPES.map((t) => [t, tally()])), total: tally(), unreadable: [], misses: [], extras: [], detections: 0, leaks: 0 };
  for (const doc of docs) {
    const detections: Detection[] = detect([{ id: doc.name, pages: doc.pages, ...(withModel ? { ner: doc.ner } : {}) }]);
    const accepted = detections.filter((d) => d.accepted);
    const places = detections.filter((d) => !d.accepted && d.category === "VILLE").map((d) => d.text);
    const output = redactPdf(doc.pdf, accepted.map((d) => ({ page: d.page, rects: d.rects, label: d.label })));
    const after = await readPages(output, doc.pages.filter((p) => p.source === "ocr").map((p) => p.page));
    r.detections += accepted.length;
    r.leaks += findLeaks(after, accepted, places).length;

    const planted: { page: number; start: number; end: number }[] = [];
    for (const { value, type } of doc.identifiers) {
      let count = 0;
      const missed: string[] = [];
      for (const page of doc.pages) {
        const spans = accepted.filter((d) => d.page === page.page);
        for (const o of occurrences(page.text, value)) {
          count++;
          planted.push({ page: page.page, ...o });
          if (uncovered(page.text, o, spans)) missed.push(context(page.text, o.start, o.end));
        }
      }
      // An identifier the OCR did not read as written cannot be scored.
      if (!count) {
        r.unreadable.push({ doc: doc.name, value });
        continue;
      }
      const readableAfter = after.some((p) => occurrences(p.text, value).length > 0);
      for (const t of [r.byType[type], r.total]) {
        t.identifiers++;
        t.removed += readableAfter ? 0 : 1;
        t.occurrences += count;
        t.masked += count - missed.length;
      }
      if (missed.length || readableAfter) r.misses.push({ doc: doc.name, type, value, occurrences: count, missed: missed.length, readableAfter, contexts: missed.slice(0, 3) });
    }
    // Masked text that belongs to no planted identifier.
    for (const d of accepted) {
      const page = doc.pages.find((p) => p.page === d.page)!;
      const rest = uncovered(page.text, d, planted.filter((o) => o.page === d.page));
      if (rest) r.extras.push({ doc: doc.name, category: d.category, source: d.source, text: rest, context: context(page.text, d.start, d.end) });
    }
  }
  return r;
}

const cell = (n: number, d: number) => `${n}/${d} (${percent(n, d)})`;

const rules = await evaluate(inputs, detectCorpus, false);
const full = await evaluate(inputs, detectCorpus, true);

const lines = [
  "# Pseudonymisation locale : mesure sur les documents fictifs",
  "",
  "Généré par `web/scripts/eval-pseudonymisation.ts`. Lecture et limites : `docs/evaluation-pseudonymisation.md`.",
  "",
  `${inputs.length} documents, ${inputs.reduce((n, d) => n + d.pages.length, 0)} pages, ${full.total.identifiers} identifiants plantés distincts par document, ${full.total.occurrences} occurrences.`,
  "",
  "## Rappel par type",
  "",
  "« Retirés » : l'identifiant n'est plus lisible nulle part dans le document masqué. « Occurrences » : mentions entièrement couvertes par un masque.",
  "",
  "| Type | Retirés, règles seules | Retirés, règles + modèle local | Occurrences, règles seules | Occurrences, règles + modèle local |",
  "|---|---|---|---|---|",
  ...[...TYPES, "Total"].map((t) => {
    const [a, b] = t === "Total" ? [rules.total, full.total] : [rules.byType[t], full.byType[t]];
    return `| ${t} | ${cell(a.removed, a.identifiers)} | ${cell(b.removed, b.identifiers)} | ${cell(a.masked, a.occurrences)} | ${cell(b.masked, b.occurrences)} |`;
  }),
];
const missLines = (r: Result) => (r.misses.length ? r.misses.map((m) => `- \`${m.doc}\` : ${m.value} (${m.type}), ${m.missed}/${m.occurrences} occurrences non masquées${m.readableAfter ? "" : ", illisible après masquage"} — ${m.contexts.map((c) => `« ${c} »`).join(" ; ")}`) : ["- aucun"]);
lines.push("", "## Oublis, règles seules", "", ...missLines(rules), "", "## Oublis, règles + modèle local", "", ...missLines(full));
if (full.unreadable.length) lines.push("", "Non notés (mal lus par l'OCR) :", "", ...full.unreadable.map((u) => `- \`${u.doc}\` : ${u.value}`));

const extraGroups = (r: Result) => {
  const groups = new Map<string, { category: string; text: string; count: number; docs: Set<string>; context: string }>();
  for (const e of r.extras) {
    const k = `${e.category}|${e.text}`;
    const g = groups.get(k) ?? { category: e.category, text: e.text, count: 0, docs: new Set(), context: e.context };
    g.count++;
    g.docs.add(e.doc);
    groups.set(k, g);
  }
  return [...groups.values()].sort((a, b) => Number(wronglyMasked(b.category, b.text)) - Number(wronglyMasked(a.category, a.text)) || a.category.localeCompare(b.category) || b.count - a.count);
};
lines.push(
  "",
  "## Texte masqué hors identifiants plantés",
  "",
  "La vérité ne liste ni les villes, ni les établissements et leurs coordonnées, ni tous les prénoms : la plupart de ces masques sont justifiés. « Erreur » : jugé à la main (`web/scripts/eval-lib.ts`).",
  "",
  "| | Masques | Avec du texte hors vérité | Dont erreurs | Part d'erreurs |",
  "|---|---|---|---|---|",
  ...([["Règles seules", rules], ["Règles + modèle local", full]] as const).map(([title, r]) => {
    const wrong = r.extras.filter((e) => wronglyMasked(e.category, e.text)).length;
    return `| ${title} | ${r.detections} | ${r.extras.length} | ${wrong} | ${percent(wrong, r.detections)} |`;
  }),
  "",
  "Liste (règles + modèle local) :",
  "",
  "| Jugement | Catégorie | Texte | Masques | Documents | Exemple |",
  "|---|---|---|---|---|---|",
  ...extraGroups(full).map((g) => `| ${wronglyMasked(g.category, g.text) ? "**erreur**" : ""} | ${g.category} | ${g.text.replace(/\|/g, "\\|")} | ${g.count} | ${g.docs.size} | ${g.context.replace(/\|/g, "\\|")} |`),
);

const history: { set: string; before: string; rules: Result; full: Result; nowRules: Result; nowFull: Result }[] = [];
if (process.argv.includes("--history")) {
  for (const set of SETS) {
    if (!set.before) continue;
    const dir = mkdtempSync(join(tmpdir(), "addictoscope-eval-"));
    try {
      const tar = execFileSync("git", ["-C", ROOT, "archive", set.before, "web/src"], { maxBuffer: 1 << 28 });
      execFileSync("tar", ["-x", "-C", dir], { input: tar });
      const old = ((await import(/* @vite-ignore */ join(dir, "web/src/pii/detect.ts"))) as { detectCorpus: Detect }).detectCorpus;
      const docs = inputs.filter((d) => set.member(d.name));
      const before = execFileSync("git", ["-C", ROOT, "rev-parse", "--short", set.before], { encoding: "utf8" }).trim();
      history.push({ set: set.title, before, rules: await evaluate(docs, old, false), full: await evaluate(docs, old, true), nowRules: await evaluate(docs, detectCorpus, false), nowFull: await evaluate(docs, detectCorpus, true) });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }
  lines.push(
    "",
    "## Détecteur d'avant chaque lot de documents",
    "",
    "Règles dans leur état juste avant l'arrivée du lot dans le dépôt, donc non corrigées sur lui. Identifiants retirés.",
    "",
    "| Lot | Détecteur | Règles seules, avant | Règles + modèle local, avant | Règles seules, aujourd'hui | Règles + modèle local, aujourd'hui |",
    "|---|---|---|---|---|---|",
    ...history.map((h) => `| ${h.set} | \`${h.before}\` | ${[h.rules, h.full, h.nowRules, h.nowFull].map((r) => cell(r.total.removed, r.total.identifiers)).join(" | ")} |`),
  );
  for (const h of history) {
    lines.push("", `### ${h.set}, détecteur \`${h.before}\` (règles + modèle local)`, "", "| Type | Retirés | Occurrences masquées |", "|---|---|---|");
    for (const t of TYPES) if (h.full.byType[t].identifiers) lines.push(`| ${t} | ${cell(h.full.byType[t].removed, h.full.byType[t].identifiers)} | ${cell(h.full.byType[t].masked, h.full.byType[t].occurrences)} |`);
    lines.push("", "Oublis :", "", ...missLines(h.full));
  }
}

/** The masked texts themselves are listed in the report. */
const summary = ({ extras, ...r }: Result) => ({ ...r, extras: extras.length, wronglyMasked: extras.filter((e) => wronglyMasked(e.category, e.text)).length });
mkdirSync(OUT, { recursive: true });
writeFileSync(resolve(OUT, "rapport.md"), lines.join("\n") + "\n");
writeFileSync(resolve(OUT, "resultats.json"), JSON.stringify(
    {
      identifiers: Object.fromEntries(inputs.map((d) => [d.name, Object.fromEntries(d.identifiers.map((i) => [i.value, i.type]))])),
      rules: summary(rules),
      full: summary(full),
      history: history.map((h) => ({ ...h, rules: summary(h.rules), full: summary(h.full), nowRules: summary(h.nowRules), nowFull: summary(h.nowFull) })),
    },
    null,
    1,
  ) + "\n");
console.log(lines.slice(0, 40).join("\n"));
console.log(`leaks reported by the app's own check: ${rules.leaks} (rules), ${full.leaks} (rules + model)`);
