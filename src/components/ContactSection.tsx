import { isPlaceholder, site } from "@/config/site";
import { ContactForm } from "./ContactForm";
import { Val } from "./Val";

export function ContactSection({ as: Title = "h2" }: { as?: "h1" | "h2" }) {
  const { email, phone, street, zip, city } = site.contact;
  return (
    <section id="kontakt" className="section section--contact" aria-labelledby="contact-title">
      <div className="wrap contact">
        <div className="contact__intro">
          <p className="kicker kicker--light">Kontakt</p>
          <Title id="contact-title" className="section-title">
            Ein kurzes Gespräch, dann ein Festpreis.
          </Title>
          <p className="section-lead">
            Steht ein Termin mit Versicherer oder Behörde an, fehlen Brandschutzhelfer oder ist die Brandschutzordnung
            veraltet? Schreiben Sie mir kurz oder rufen Sie an. Das Erstgespräch kostet nichts.
          </p>
          <dl className="contact__details">
            <div>
              <dt>Telefon</dt>
              <dd>
                {isPlaceholder(phone) ? <Val v={phone} /> : <a href={`tel:${phone.replace(/[^0-9+]/g, "")}`}>{phone}</a>}
                <span className="contact__note">Wenn ich nicht rangehen kann, rufe ich zurück.</span>
              </dd>
            </div>
            <div>
              <dt>E-Mail</dt>
              <dd>{isPlaceholder(email) ? <Val v={email} /> : <a href={`mailto:${email}`}>{email}</a>}</dd>
            </div>
            <div>
              <dt>Standort</dt>
              <dd>
                <Val v={street} />, <Val v={zip} /> <Val v={city} />
              </dd>
            </div>
            <div>
              <dt>Einsatzgebiet</dt>
              <dd>{site.region.areas.join(", ")}</dd>
            </div>
          </dl>
        </div>
        <div className="contact__form">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
