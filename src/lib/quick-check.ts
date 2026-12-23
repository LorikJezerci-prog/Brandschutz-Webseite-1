/**
 * Brandschutz-Schnellcheck: grobe Orientierung aus wenigen Angaben.
 * Wird auf dem Server für den Ausgangszustand und im Browser bei jeder
 * Änderung ausgewertet. Gespeichert oder gesendet wird dabei nichts; erst ein
 * Klick auf „Ergebnis ins Formular übernehmen“ schreibt es als Text ins Kontaktformular.
 *
 * Grundlage (Wortlaut geprüft am 23.12.2026):
 * - ASR A2.2 Nr. 7.3: 5 % Brandschutzhelfer in der Regel ausreichend, mehr z. B. bei erhöhter
 *   Brandgefährdung, vielen Personen oder eingeschränkter Mobilität
 * - ASR A2.2 Nr. 7.1 Abs. 2: Aushang (z. B. Brandschutzordnung Teil A) bei erhöhter Brandgefährdung,
 *   Pflicht zum Flucht- und Rettungsplan oder häufigen Besuchern und Fremdfirmen
 * - ASR A2.3 Nr. 10 und 11: Flucht- und Rettungsplan, Evakuierungsübungen
 * - ArbStättV § 6 Abs. 4, ASR A2.2 Nr. 7.2: Unterweisung mindestens jährlich
 */

export type Answers = {
  staff: string;
  floors: boolean;
  visitors: boolean;
  hazard: boolean;
  bso: boolean;
  briefed: boolean;
};

export type Hint = { tone: "todo" | "check" | "ok"; title: string; text: string };

export function evaluate(a: Answers): Hint[] {
  const n = Math.max(0, Math.floor(Number(a.staff) || 0));
  const hints: Hint[] = [];
  const planLikely = a.floors || a.visitors || a.hazard;
  const noticeNeeded = a.visitors || a.hazard;

  if (n > 0) {
    const helpers = Math.max(1, Math.ceil(n * 0.05));
    const more = a.hazard || a.visitors;
    hints.push({
      tone: "check",
      title: more ? `Brandschutzhelfer: eher mehr als\u00a0${helpers}` : `Brandschutzhelfer: mindestens\u00a0${helpers}`,
      text: more
        ? "5 % der Beschäftigten sind der Regelwert. Bei erhöhter Brandgefährdung oder vielen Personen im Haus braucht es oft mehr."
        : "In der Regel reichen 5 % der Beschäftigten. Planen Sie Urlaub, Schichten und Krankheit mit ein.",
    });
  }

  hints.push(
    a.briefed
      ? { tone: "ok", title: "Unterweisung aktuell", text: "Gut. Mindestens einmal im Jahr gehört auch das Verhalten im Brandfall dazu." }
      : { tone: "todo", title: "Unterweisung nachholen", text: "Beschäftigte müssen mindestens einmal im Jahr unterwiesen werden, auch zum Verhalten im Brandfall." },
  );

  if (!a.bso) {
    hints.push({
      tone: noticeNeeded ? "todo" : "check",
      title: "Brandschutzordnung erstellen",
      text: noticeNeeded
        ? "Bei Besuchern oder erhöhter Brandgefährdung müssen die Regeln für den Brandfall aushängen, zum Beispiel als Brandschutzordnung Teil A."
        : "Regeln für den Brandfall muss jeder Betrieb festlegen. Eine kurze Brandschutzordnung ist der übliche Weg.",
    });
  } else {
    hints.push({ tone: "ok", title: "Brandschutzordnung vorhanden", text: "Prüfen Sie, ob Ansprechpartner, Telefonnummern und Sammelstelle noch stimmen." });
  }

  if (planLikely) {
    hints.push({
      tone: "check",
      title: "Flucht- und Rettungsplan prüfen",
      text: "Er kann nötig sein bei unübersichtlichen Wegen, vielen Ortsfremden oder erhöhter Gefährdung. Dann sind auch regelmäßige Räumungsübungen Pflicht.",
    });
  }

  if (a.hazard || (a.visitors && n >= 50)) {
    hints.push({
      tone: "check",
      title: "Brandschutzbeauftragten prüfen",
      text: "Ob einer bestellt werden muss, steht oft in der Baugenehmigung, in den Bedingungen des Versicherers oder folgt aus der Gefährdungsbeurteilung.",
    });
  }

  return hints;
}

export const initialAnswers: Answers = { staff: "20", floors: false, visitors: false, hazard: false, bso: false, briefed: false };

export const questions: { key: Exclude<keyof Answers, "staff">; label: string }[] = [
  { key: "floors", label: "Mehrere Geschosse oder ein verwinkeltes Gebäude" },
  { key: "visitors", label: "Kunden, Besucher oder Bewohner im Gebäude" },
  { key: "hazard", label: "Brennbare Stoffe, Lager, Werkstatt oder Heißarbeiten" },
  { key: "bso", label: "Eine Brandschutzordnung ist vorhanden" },
  { key: "briefed", label: "Unterweisung in den letzten 12 Monaten" },
];

/* ---------- Übergabe an das Kontaktformular ---------- */

export const QUICKCHECK_EVENT = "bsr:schnellcheck";
export type QuickCheckDetail = { text: string; staff: string };
const HEAD = "Meine Angaben im Schnellcheck:";

export function answersAsText(a: Answers): string {
  const n = Math.max(0, Math.floor(Number(a.staff) || 0));
  return [HEAD, ...(n ? [`– ${n} Beschäftigte`] : []), ...questions.map((q) => `– ${q.label}: ${a[q.key] ? "ja" : "nein"}`)].join("\n");
}

/** Setzt den Schnellcheck-Block in die Nachricht. Eigener Text bleibt stehen, ein alter Block wird ersetzt. */
export function mergeIntoMessage(message: string, block: string): string {
  const own = message.replace(new RegExp(`${HEAD}(\\r?\\n– [^\\n]*)*`), "").replace(/\n{3,}/g, "\n\n").trim();
  return own ? `${own}\n\n${block}` : block;
}
