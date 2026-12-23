import { describe, expect, it } from "vitest";
import { answersAsText, evaluate, initialAnswers, mergeIntoMessage } from "@/lib/quick-check";

const titles = (a: Partial<typeof initialAnswers>) => evaluate({ ...initialAnswers, ...a }).map((h) => h.title.replace(/\u00a0/g, " "));

describe("Schnellcheck", () => {
  it("rechnet 5 % und rundet auf", () => {
    expect(titles({ staff: "20" })[0]).toBe("Brandschutzhelfer: mindestens 1");
    expect(titles({ staff: "41" })[0]).toBe("Brandschutzhelfer: mindestens 3");
    expect(titles({ staff: "40", hazard: true })[0]).toBe("Brandschutzhelfer: eher mehr als 2");
    expect(titles({ staff: "" })[0]).not.toContain("Brandschutzhelfer:");
  });

  it("weist bei erhöhter Gefährdung, Besuchern oder verwinkeltem Gebäude auf den Flucht- und Rettungsplan hin", () => {
    for (const a of [{ floors: true }, { visitors: true }, { hazard: true }]) expect(titles(a)).toContain("Flucht- und Rettungsplan prüfen");
    expect(titles({})).not.toContain("Flucht- und Rettungsplan prüfen");
  });

  it("übergibt die Angaben ans Formular, ohne eigenen Text zu löschen", () => {
    const eins = answersAsText({ ...initialAnswers, staff: "40" });
    const zwei = answersAsText({ ...initialAnswers, staff: "80", hazard: true });
    expect(mergeIntoMessage("", eins)).toBe(eins);
    const mitText = mergeIntoMessage("Bitte um Rückruf.", eins);
    expect(mitText).toContain("Bitte um Rückruf.");
    const ersetzt = mergeIntoMessage(`${mitText}\n\nDanke!`, zwei);
    expect(ersetzt).toContain("Bitte um Rückruf.");
    expect(ersetzt).toContain("Danke!");
    expect(ersetzt).toContain("80 Beschäftigte");
    expect(ersetzt).not.toContain("40 Beschäftigte");
  });
});
