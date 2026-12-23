/**
 * Zentrale Unternehmensdaten.
 *
 * Alles, was noch nicht feststeht, ist mit ph("…") als Platzhalter markiert.
 * Platzhalter werden auf der Website sichtbar hervorgehoben und von
 * `npm run check:launch` gemeldet. Vor der Veröffentlichung müssen alle
 * Platzhalter durch echte, belegbare Angaben ersetzt sein.
 */

export type Placeholder = { placeholder: string };
export type Value = string | Placeholder;

export const ph = (label: string): Placeholder => ({ placeholder: label });
export const isPlaceholder = (v: unknown): v is Placeholder =>
  typeof v === "object" && v !== null && "placeholder" in v;
export const text = (v: Value) => (isPlaceholder(v) ? `[Platzhalter: ${v.placeholder}]` : v);

/**
 * Frühester Tag, an dem die Seite öffentlich gehen darf: Tag der Abschlussprüfung
 * zum Brandschutzbeauftragten. Die Seite beschreibt den Stand nach bestandenem
 * Lehrgang; vorher wäre das irreführende Werbung (§ 5 UWG).
 * `npm run check:launch` schlägt fehl, solange dieses Datum nicht erreicht ist
 * oder `courseCertificate` nicht auf true steht.
 */
export const launch = {
  notBefore: "2026-12-03",
  /** Erst auf true setzen, wenn das Zeugnis tatsächlich vorliegt */
  courseCertificate: true,
  /** Sichtbarer Starttermin im Vorstart-Modus */
  startLabel: "4. Dezember 2026",
} as const;

/**
 * Vorstart-Modus: Die Seite ist online, zeigt aber den Starttermin, die Ausbildung als
 * „Abschluss Dezember 2026“ und keine Titel. Endet automatisch, sobald
 * `launch.courseCertificate` auf true steht.
 */
export const prelaunch = !launch.courseCertificate;

export const site = {
  name: "Brandschutz Ried",
  shortName: "Brandschutz Ried",
  /** Öffentliche Adresse, wird über NEXT_PUBLIC_SITE_URL gesetzt */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.brandschutz-ried.de",
  description:
    "Brandschutzhelfer-Ausbildung, Brandschutzordnung, Begehungen und externer Brandschutzbeauftragter für Betriebe in Lampertheim, an der Bergstraße und im Rhein-Neckar-Raum. Mit Festpreis vorab.",
  region: {
    label: "Hessisches Ried · Bergstraße · Rhein-Neckar",
    areas: ["Lampertheim", "Hessisches Ried", "Bergstraße", "Worms", "Rhein-Neckar"],
  },

  /** Zugesagte Antwortzeit auf Anfragen (Entscheidung 23.12.2026). Auch in public/kontakt.php. */
  responseTime: "innerhalb von 2\u00a0Werktagen",

  /** Hinweisleiste ganz oben. null = keine Leiste. */
  announcement: { strong: "Termine ab Januar 2027:", text: "Begehungen und Schulungen jetzt anfragen." } as {
    strong: string;
    text: string;
  } | null,

  social: {
    instagram: { handle: "brandschutzried", url: "https://www.instagram.com/brandschutzried/" },
  },

  /**
   * Suchmaschinen erst zulassen, wenn alle Platzhalter ersetzt sind und das
   * Gewerbe angemeldet ist.
   */
  indexable: true,

  founder: {
    name: "Lorik Jezerci" as Value,
    /** Ab Zeugnis (03.12.2026): "Brandschutzbeauftragter (DGUV 205-003)" */
    role: "Brandschutzbeauftragter (DGUV 205-003)",
  },

  contact: {
    email: "info@brandschutz-ried.de" as Value,
    phone: "0176 62974724" as Value,
    street: "Friedrichstraße 42" as Value,
    zip: "68623" as Value,
    city: "Lampertheim" as Value,
  },

  legal: {
    owner: "Lorik Jezerci" as Value,
    /** USt-IdNr. nur angeben, wenn vorhanden. null = Abschnitt ausgeblendet. Die Steuernummer gehört nicht ins Impressum. */
    vatId: null as Value | null,
    // Wirtschafts-Identifikationsnummer (§ 5 Abs. 1 Nr. 6 DDG), sobald vom BZSt zugeteilt
    economicId: null as Value | null,
    hostingProvider: "ALL-INKL.COM – Neue Medien Münnich, Hauptstraße 68, 02742 Friedersdorf" as Value,
    mailProvider: "ALL-INKL.COM – Neue Medien Münnich (eigener Mailserver der Domain, Deutschland)" as Value,
    /** Pflicht nach § 2 Abs. 1 Nr. 11 DL-InfoV, sobald die Versicherung besteht. null = Abschnitt ausgeblendet. */
    insurer: "Mecklenburgische Versicherungs-Gesellschaft a. G., Platz der Mecklenburgischen 1, 30625 Hannover" as Value | null,
    insuranceScope: "Deutschland" as Value | null,
    /** Beginn laut Antrag vom 07.12.2026. Wenn die Police da ist und der Schutz läuft: auf null setzen und Geltungsbereich abgleichen. */
    insuranceStart: "1. Januar 2027" as Value | null,
  },

  /**
   * Nachgewiesene Qualifikationen und laufende Weiterbildung. Nur eintragen,
   * was durch Zeugnis oder Bescheinigung belegbar ist.
   */
  qualifications: [
    {
      label: "Werkfeuerwehr",
      detail: "Oberfeuerwehrmann in einer Werkfeuerwehr",
      state: "vorhanden" as "vorhanden" | "in-weiterbildung",
    },
    {
      label: "Brandschutzbeauftragter",
      // Wortlaut nach Zeugnis BSB-2026-LH-04 vom 03.12.2026
      detail: "Ausbildung nach DGUV Information 205-003: 8\u00a0Seminartage und Projektphase, mit Löschübung, Projektarbeit sowie schriftlicher und mündlicher Prüfung (Dezember 2026)",
      state: launch.courseCertificate ? "vorhanden" : "in-weiterbildung",
    },
  ],

  /**
   * Spätere Erweiterungen. Sie bleiben ausgeblendet, bis sie wirklich
   * umgesetzt sind; es gibt keine Attrappen.
   */
  features: {
    booking: false,
    downloads: false,
    trainingCatalog: false,
  },
} as const;

export const nav = [
  { href: "/#leistungen", label: "Leistungen" },
  { href: "/#branchen", label: "Branchen" },
  { href: "/#schnellcheck", label: "Schnellcheck" },
  { href: "/#hintergrund", label: "Über mich" },
  { href: "/#fragen", label: "Fragen" },
  { href: "/#kontakt", label: "Kontakt" },
] as const;
