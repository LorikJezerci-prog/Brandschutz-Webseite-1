import { site } from "@/config/site";

const steps = [
  ["Anfragen", `Sie schildern kurz Ihren Betrieb und den Anlass. Ich melde mich ${site.responseTime}.`],
  ["Festpreis erhalten", "Offene Fragen klären wir am Telefon. Danach bekommen Sie ein schriftliches Angebot mit Festpreis."],
  ["Termin vor Ort", "Begehung, Schulung mit Löschübung oder Rundgang für Ihre Brandschutzordnung."],
  ["Ergebnis in der Hand", "Sie bekommen Bericht, Dokumente oder Bescheinigungen. Auf Wunsch betreue ich Ihren Betrieb dauerhaft."],
] as const;

export function Steps() {
  return (
    <section id="ablauf" className="section section--tint" aria-labelledby="steps-title">
      <div className="wrap">
        <div className="section-head">
          <p className="kicker">Ablauf</p>
          <h2 id="steps-title" className="section-title">
            Vom ersten Anruf bis zum fertigen Bericht.
          </h2>
        </div>
        <ol className="steps">
          {steps.map(([t, d], i) => (
            <li key={t} className="step">
              <span className="step__num" aria-hidden="true">
                {i + 1}
              </span>
              <h3 className="step__title">{t}</h3>
              <p className="step__text">{d}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
