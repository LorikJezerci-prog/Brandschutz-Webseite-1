import type { Metadata } from "next";
import { site, text } from "@/config/site";

export const metadata: Metadata = { title: "Anfrage gesendet", robots: { index: false }, alternates: { canonical: "/kontakt/danke/" } };

/** Ziel nach dem Absenden ohne JavaScript */
export default function ThanksPage() {
  return (
    <section className="page-hero" style={{ minHeight: "70vh" }}>
      <div className="wrap">
        <p className="kicker kicker--light">Kontakt</p>
        <h1>Vielen Dank, Ihre Anfrage ist angekommen.</h1>
        <p>
          Ich melde mich {site.responseTime} bei Ihnen. Wenn es eilt, erreichen Sie mich unter {text(site.contact.phone)}.
        </p>
        <p>
          <a className="btn btn--ghost" href="/">
            Zur Startseite
          </a>
        </p>
      </div>
    </section>
  );
}
