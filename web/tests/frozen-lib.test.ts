import { describe, expect, it } from "vitest";

import { align, locate, markType, parseSource } from "../scripts/frozen-lib";

const place = (source: string, read: string) => {
  const { text, marks } = parseSource(source);
  const map = align(text, read);
  return marks.map((m) => {
    const span = locate(m, text, read, map);
    return span && read.slice(span.start, span.end);
  });
};

describe("parseSource", () => {
  it("strips the marks and keeps their place", () => {
    const { text, marks } = parseSource("Dr {n:BOISSON} : [première boisson] au <CSAPA>, <{m:a@b.example}>");
    expect(text).toBe("Dr BOISSON : première boisson au CSAPA, <a@b.example>");
    expect(marks.map((m) => [m.kind, text.slice(m.start, m.end)])).toEqual([
      ["identifier", "BOISSON"],
      ["keep", "première boisson"],
      ["neutral", "CSAPA"],
      ["identifier", "a@b.example"],
    ]);
  });

  it("tells a social security number from another number", () => {
    const types = parseSource("{i:1 67 03 67 990 118 08} {i:RC25-118} {i:149900817} {c:Fumel}").marks.map(markType);
    expect(types).toEqual(["NIR", "N° de dossier ou de séjour", "N° professionnel (RPPS, ADELI)", "Commune"]);
  });
});

describe("locate", () => {
  it("tells a name from the same word used in the clinical text", () => {
    expect(place("Dr {n:BOISSON}. Première [boisson] à 7 h", "Dr BOISSON.\nPremière boisson à 7 h")).toEqual(["BOISSON", "boisson"]);
  });

  it("finds a mark the OCR misread or cut over two lines", () => {
    expect(place("Mme {n:QUÉMÉNEUR}, {a:péniche Alphonsine II, ponton 7} ici", "Mme QUEMENFUR, péniche Alphonsine\nIl, ponton 7 ici")).toEqual(["QUEMENFUR", "péniche Alphonsine\nIl, ponton 7"]);
  });

  it("says when the text is gone", () => {
    expect(place("Vu avec {p:Capucine} et [Korsakoff]", "Vu avec et")).toEqual([null, null]);
  });
});
