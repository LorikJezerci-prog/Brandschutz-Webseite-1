import { services } from "@/config/services";

/**
 * Regeln des Kontaktformulars. Dieselben Regeln stehen in public/kontakt.php;
 * tests/kontakt-php.test.ts prüft, dass beide Seiten gleich entscheiden.
 *
 * Pflicht sind nur drei Dinge: ein Name, ein Kontaktweg (E-Mail oder Telefon)
 * und worum es geht (ein Thema oder ein kurzer Text). Alles andere ist freiwillig.
 */

export const OTHER_SERVICE = "sonstiges";

/** Themen, die im Formular als Auswahl stehen. Andere Leistungen kommen über ?leistung=… dazu. */
export const mainTopics: { value: string; label: string }[] = [
  { value: "brandschutzhelfer", label: "Brandschutzhelfer ausbilden" },
  { value: "brandschutzordnung", label: "Brandschutzordnung" },
  { value: "brandschutzbegehung", label: "Begehung mit Bericht" },
  { value: "externer-brandschutzbeauftragter", label: "Externer Brandschutzbeauftragter" },
];
export const otherTopic = { value: OTHER_SERVICE, label: "Etwas anderes" };

export interface ContactInput {
  service: string;
  message: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  location: string;
  staff: string;
  reach: string;
}

export type ContactField = keyof ContactInput;
export type FieldErrors = Partial<Record<ContactField, string>>;

/** Höchstlängen, auch für maxLength im Formular */
export const limits: Record<ContactField, number> = {
  service: 60,
  message: 4000,
  name: 100,
  email: 200,
  phone: 40,
  company: 150,
  location: 150,
  staff: 6,
  reach: 100,
};

const EMAIL = /^[^\s@,;:<>"()[\]\\]+@[^\s@,;:<>"()[\]\\]+\.[^\s@.,;:<>"()[\]\\]{2,}$/;
const PHONE = /^[0-9+()/\-.\s]{6,40}$/;
const known = new Set([...services.map((s) => s.slug), OTHER_SERVICE]);

/** Entfernt Steuerzeichen; einzeilige Felder verlieren auch Zeilenumbrüche (Schutz vor Header-Injection). */
const clean = (v: unknown, multiline = false) => {
  if (typeof v !== "string") return "";
  const s = v.replace(multiline ? /[\u0000-\u0009\u000B\u000C\u000E-\u001F\u007F]/g : /[\u0000-\u001F\u007F]/g, " ");
  return s.trim();
};

export function validateContact(raw: Record<string, unknown>): { data?: ContactInput; errors: FieldErrors } {
  const data: ContactInput = {
    service: clean(raw.service),
    message: clean(raw.message, true),
    name: clean(raw.name),
    email: clean(raw.email),
    phone: clean(raw.phone),
    company: clean(raw.company),
    location: clean(raw.location),
    staff: clean(raw.staff),
    reach: clean(raw.reach),
  };
  const e: FieldErrors = {};

  if (data.service && !known.has(data.service)) e.service = "Bitte wählen Sie ein Thema aus.";
  else if ((!data.service || data.service === OTHER_SERVICE) && data.message.length < 5)
    e.message = "Bitte wählen Sie ein Thema oder schreiben Sie kurz, worum es geht.";
  if (data.message.length > limits.message) e.message = "Die Nachricht ist zu lang (höchstens 4000 Zeichen).";

  if (data.name.length < 2) e.name = "Bitte geben Sie Ihren Namen an.";
  else if (data.name.length > limits.name) e.name = "Der Name ist zu lang (höchstens 100 Zeichen).";

  if (!data.email && !data.phone) e.email = "Bitte geben Sie eine E-Mail-Adresse oder eine Telefonnummer an.";
  if (data.email && (!EMAIL.test(data.email) || data.email.length > limits.email))
    e.email = "Diese E-Mail-Adresse ist nicht vollständig. Beispiel: name@firma.de";
  if (data.phone && (!PHONE.test(data.phone) || data.phone.replace(/\D/g, "").length < 6))
    e.phone = "Bitte prüfen Sie die Telefonnummer. Beispiel: 06206 123456";

  if (data.company.length > limits.company) e.company = "Der Firmenname ist zu lang (höchstens 150 Zeichen).";
  if (data.location.length > limits.location) e.location = "Die Ortsangabe ist zu lang (höchstens 150 Zeichen).";
  if (data.staff && !/^[0-9]{1,6}$/.test(data.staff)) e.staff = "Bitte nur eine Zahl eintragen, zum Beispiel 25.";
  if (data.reach.length > limits.reach) e.reach = "Bitte kürzer fassen (höchstens 100 Zeichen).";

  return Object.keys(e).length ? { errors: e } : { data, errors: {} };
}

/** Voller Name einer Leistung, wie er in der E-Mail und in der Auswahl steht */
export const topicTitle = (value: string) =>
  services.find((s) => s.slug === value)?.title ?? (value === OTHER_SERVICE ? otherTopic.label : "");
