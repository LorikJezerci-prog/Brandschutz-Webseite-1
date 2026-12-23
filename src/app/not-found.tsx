import type { Metadata } from "next";

export const metadata: Metadata = { title: "Seite nicht gefunden", robots: { index: false }, alternates: { canonical: null } };

export default function NotFound() {
  return (
    <section className="page-hero" style={{ minHeight: "70vh" }}>
      <div className="wrap">
        <p className="kicker kicker--light">Fehler 404</p>
        <h1>Dieser Weg führt nicht weiter.</h1>
        <p>Diese Seite gibt es nicht oder nicht mehr. Hier geht es sicher zurück:</p>
        <p className="page-hero__actions">
          <a className="btn btn--primary" href="/">
            Zur Startseite
          </a>
          <a className="btn btn--ghost" href="/leistungen/">
            Alle Leistungen
          </a>
        </p>
      </div>
    </section>
  );
}
