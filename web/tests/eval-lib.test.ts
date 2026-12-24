import { describe, expect, it } from "vitest";

import { identifierType, percent, uncovered } from "../scripts/eval-lib";
import { GROUND_TRUTH } from "./helpers";

describe("identifierType", () => {
  it.each([
    ["14/06/1978", "Date de naissance"],
    ["2 78 06 33 063 042 44", "NIR"],
    ["06 12 34 56 78", "Téléphone"],
    ["0045127893", "IPP"],
    ["A123456789", "N° de dossier ou de séjour"],
    ["2024-0112", "N° de dossier ou de séjour"],
    ["24031700871", "N° de dossier ou de séjour"],
    ["sylvie.marchand78@example.fr", "E-mail"],
    ["12 rue des Tilleuls", "Adresse"],
    ["résidence Les Tilleuls, appt 12", "Adresse"],
    ["MARCHAND", "Nom de famille"],
    ["Anne-Sophie", "Prénom"],
  ])("reads the type of %s", (value, type) => {
    expect(identifierType(value, [])).toBe(type);
  });

  it("takes a first name planted again in capitals for a first name", () => {
    expect(identifierType("GERARD", ["LABORDERIE", "Gérard"])).toBe("Prénom");
    expect(identifierType("GERARD", ["LABORDERIE"])).toBe("Nom de famille");
  });

  it("gives every planted identifier made of digits a type of its own", () => {
    for (const planted of Object.values(GROUND_TRUTH)) {
      for (const value of planted.filter((v) => /\d/.test(v))) expect(["Nom de famille", "Prénom"]).not.toContain(identifierType(value, planted));
    }
  });
});

describe("uncovered", () => {
  const text = "Mme MARCHAND Sylvie";
  it("is empty when every word is covered", () => {
    expect(uncovered(text, { start: 4, end: 19 }, [{ start: 4, end: 12 }, { start: 13, end: 19 }])).toBe("");
  });
  it("keeps a word covered in part only", () => {
    expect(uncovered(text, { start: 4, end: 19 }, [{ start: 4, end: 15 }])).toBe("Sylvie");
    expect(uncovered(text, { start: 0, end: 19 }, [])).toBe("Mme MARCHAND Sylvie");
  });
});

it("never rounds up to 100 %", () => {
  expect(percent(4204, 4206)).toBe("99,9 %");
  expect(percent(4, 4)).toBe("100,0 %");
  expect(percent(0, 0)).toBe("–");
});
