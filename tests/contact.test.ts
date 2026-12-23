import { describe, expect, it } from "vitest";
import { services } from "@/config/services";
import { mainTopics, topicTitle, validateContact } from "@/lib/contact/validate";

const valid = {
  service: "brandschutzordnung",
  message: "Wir benötigen eine aktuelle Brandschutzordnung für unser Lager.",
  name: "Erika Muster",
  email: "Erika@Example.de",
  phone: "+49 6206 123456",
  company: "Muster Logistik GmbH",
  location: "Lampertheim",
  staff: "40",
  reach: "vormittags",
};

describe("validateContact", () => {
  it("akzeptiert eine vollständige Anfrage", () => {
    const { data, errors } = validateContact(valid);
    expect(errors).toEqual({});
    expect(data?.staff).toBe("40");
  });

  it("verlangt nur Name, einen Kontaktweg und ein Thema", () => {
    expect(validateContact({ service: "brandschutzhelfer", name: "Al", phone: "06206 123456" }).errors).toEqual({});
    expect(validateContact({ message: "Bitte um Rückruf", name: "Al", email: "a@b.de" }).errors).toEqual({});
    expect(Object.keys(validateContact({}).errors).sort()).toEqual(["email", "message", "name"]);
  });

  it("braucht bei „Etwas anderes“ einen kurzen Text", () => {
    expect(validateContact({ ...valid, service: "sonstiges", message: "" }).errors.message).toBeDefined();
    expect(validateContact({ ...valid, service: "sonstiges" }).errors).toEqual({});
  });

  it("lehnt unbekannte Themen, kaputte Adressen und Unsinn als Telefonnummer ab", () => {
    const { errors } = validateContact({ ...valid, service: "shop", email: "erika@example", phone: "<script>" });
    expect(Object.keys(errors).sort()).toEqual(["email", "phone", "service"]);
  });

  it("entfernt Zeilenumbrüche aus einzeiligen Feldern (Header-Injection)", () => {
    const { data } = validateContact({ ...valid, company: "Firma\r\nBcc: x@y.de", name: "Erika\nBcc: x@y.de" });
    expect(`${data?.company}${data?.name}`).not.toMatch(/[\r\n]/);
  });

  it("behält Zeilenumbrüche in der Nachricht", () => {
    expect(validateContact({ ...valid, message: "Zeile eins\nZeile zwei" }).data?.message).toContain("\n");
  });

  it("kennt zu jedem Hauptthema eine Leistung", () => {
    for (const t of mainTopics) expect(services.some((s) => s.slug === t.value)).toBe(true);
    expect(topicTitle("sonstiges")).toBe("Etwas anderes");
    expect(topicTitle("gibt-es-nicht")).toBe("");
  });
});
