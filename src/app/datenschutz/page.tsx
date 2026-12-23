import type { Metadata } from "next";
import { Val } from "@/components/Val";
import { site, text } from "@/config/site";

export const metadata: Metadata = {
  title: "Datenschutz",
  description: "Datenschutzerklärung von Brandschutz Ried: keine Cookies, kein Tracking, keine Inhalte von Drittanbietern.",
  alternates: { canonical: "/datenschutz/" },
};

export default function PrivacyPage() {
  const { legal, contact, social } = site;
  return (
    <>
      <section className="page-hero">
        <div className="wrap">
          <p className="kicker kicker--light">Rechtliches</p>
          <h1>Datenschutzerklärung</h1>
          <p>Kurz gesagt: keine Cookies, kein Tracking, keine Inhalte von Drittanbietern. Nur was Sie mir schicken, kommt bei mir an.</p>
        </div>
      </section>
      <div className="legal">
        <div className="wrap">
          <h2>1. Verantwortlicher</h2>
          <p>
            <Val v={legal.owner} />, {site.name}
            <br />
            <Val v={contact.street} />, <Val v={contact.zip} /> <Val v={contact.city} />
            <br />
            Telefon: <a href={`tel:${text(contact.phone).replace(/[^0-9+]/g, "")}`}>{text(contact.phone)}</a>
            <br />
            E-Mail: <a href={`mailto:${text(contact.email)}`}>{text(contact.email)}</a>
          </p>
          <p>
            Einen Datenschutzbeauftragten habe ich nicht benannt, da die gesetzlichen Voraussetzungen dafür nicht
            vorliegen.
          </p>

          <h2>2. Aufruf der Website und Server-Logfiles</h2>
          <p>
            Beim Aufruf der Website verarbeitet der Hosting-Anbieter technisch notwendige Daten: IP-Adresse, Datum und
            Uhrzeit, aufgerufene Seite und Angaben zum Browser. Das ist nötig, um die Website auszuliefern und vor
            Angriffen zu schützen. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO. Mein berechtigtes Interesse ist eine
            sichere und funktionierende Website. Der Hosting-Anbieter löscht diese Daten automatisch, sobald sie dafür
            nicht mehr gebraucht werden.
          </p>
          <p>
            Hosting-Anbieter ist <Val v={legal.hostingProvider} />. Die Server stehen in Deutschland. Der Anbieter
            verarbeitet die Daten nur in meinem Auftrag (Art. 28 DSGVO).
          </p>

          <h2 id="kontakt">3. Kontakt per Formular, E-Mail oder Telefon</h2>
          <p>
            Im Kontaktformular sind nur drei Angaben Pflicht: Ihr Name, eine E-Mail-Adresse oder Telefonnummer und Ihr
            Anliegen. Unternehmen, Ort des Objekts, Zahl der Beschäftigten und Ihre Erreichbarkeit sind freiwillig. Ohne
            die Pflichtangaben kann ich Ihre Anfrage nicht beantworten.
          </p>
          <p>
            Ich nutze Ihre Angaben nur, um Ihre Anfrage zu bearbeiten. Das gilt auch, wenn Sie mir direkt schreiben oder
            mich anrufen. Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO, wenn es um einen Auftrag geht, sonst Art. 6
            Abs. 1 lit. f DSGVO. Mein berechtigtes Interesse ist dann die Beantwortung Ihrer Anfrage.
          </p>
          <p>
            Das Formular überträgt Ihre Angaben verschlüsselt an den Server der Website, der sie mir als E-Mail schickt.
            Mein Postfach liegt ebenfalls beim oben genannten Hosting-Anbieter in Deutschland. An anderer Stelle speichert
            der Server Ihre Angaben nicht. Ich lösche Ihre Anfrage, sobald sie erledigt ist. Wird daraus ein Auftrag,
            bewahre ich die Unterlagen so lange auf, wie es das Handels- und Steuerrecht verlangt, das sind sechs bis zehn
            Jahre.
          </p>
          <p>
            Zum Schutz vor automatischen Eingaben überträgt das Formular, wie lange das Ausfüllen gedauert hat. Außerdem
            zählt der Server, wie viele Anfragen in der letzten Stunde verschickt wurden. Ihre IP-Adresse wird dafür
            nicht gespeichert.
          </p>

          <h2>4. Keine Cookies, kein Tracking</h2>
          <p>
            Diese Website setzt keine Cookies und legt auch sonst nichts auf Ihrem Gerät ab, womit sich Besucher
            wiedererkennen lassen. Deshalb ist keine Einwilligung nach § 25 TDDDG nötig, und deshalb gibt es keinen
            Cookie-Banner. Ich verwende keine Analyse- oder Werbedienste und binde keine fremden Inhalte ein, etwa Karten
            oder Videos. Auch die Schrift kommt vom eigenen Server.
          </p>
          <p>
            Der Schnellcheck rechnet nur in Ihrem Browser. Erst wenn Sie „Ergebnis ins Formular übernehmen“ wählen,
            stehen Ihre Angaben als Text im Kontaktformular, und erst mit dem Absenden kommen sie bei mir an.
          </p>

          <h2>5. Instagram</h2>
          <p>
            Unter{" "}
            <a href={social.instagram.url} rel="noopener">
              instagram.com/{social.instagram.handle}
            </a>{" "}
            betreibe ich ein Profil. Auf dieser Website steht nur ein einfacher Link dorthin. Daten an Instagram fließen
            erst, wenn Sie ihn anklicken. Anbieter ist die Meta Platforms Ireland Limited, Merrion Road, Dublin 4, D04
            X2K5, Irland.
          </p>
          <p>
            Besuchen Sie mein Profil, verarbeitet Meta Daten über Ihre Nutzung, auch für Werbung und unter Umständen in
            den USA. Darauf habe ich keinen Einfluss. Meta stellt mir zusammengefasste Statistiken bereit („Insights“),
            aus denen ich keine einzelnen Personen erkenne. Dafür sind Meta und ich gemeinsam verantwortlich (Art. 26
            DSGVO). Schreiben Sie mir dort eine Nachricht, nutze ich sie nur, um Ihnen zu antworten. Rechtsgrundlage ist
            Art. 6 Abs. 1 lit. f DSGVO. Mein berechtigtes Interesse ist es, über meine Arbeit zu informieren. Ihre Rechte
            können Sie bei mir und direkt bei Meta geltend machen. Wie Meta mit Daten umgeht, steht in der{" "}
            <a href="https://privacycenter.instagram.com/policy/" rel="noopener">
              Datenschutzrichtlinie von Instagram
            </a>
            .
          </p>

          <h2>6. Ihre Rechte</h2>
          <ul>
            <li>Auskunft über Ihre gespeicherten Daten (Art. 15 DSGVO)</li>
            <li>Berichtigung und Löschung (Art. 16 und 17 DSGVO)</li>
            <li>Einschränkung der Verarbeitung (Art. 18 DSGVO)</li>
            <li>Datenübertragbarkeit (Art. 20 DSGVO)</li>
          </ul>
          <p>Eine kurze Nachricht an {text(contact.email)} genügt.</p>
          <div className="legal__box">
            <h3>Ihr Widerspruchsrecht (Art. 21 DSGVO)</h3>
            <p>
              Verarbeite ich Daten auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO, können Sie dem aus Gründen, die sich aus
              Ihrer besonderen Situation ergeben, jederzeit widersprechen. Ich verarbeite Ihre Daten dann nicht weiter,
              es sei denn, es gibt zwingende schutzwürdige Gründe dafür oder die Daten werden gebraucht, um Rechtsansprüche
              geltend zu machen, auszuüben oder zu verteidigen.
            </p>
          </div>
          <p>
            Sie können sich außerdem bei einer Datenschutz-Aufsichtsbehörde beschweren (Art. 77 DSGVO). Für mich zuständig
            ist der Hessische Beauftragte für Datenschutz und Informationsfreiheit, Postfach 31 63, 65021 Wiesbaden,{" "}
            <a href="https://datenschutz.hessen.de/" rel="noopener">
              datenschutz.hessen.de
            </a>
            .
          </p>
          <p>Eine automatisierte Entscheidungsfindung findet nicht statt.</p>

          <p className="legal__date">Stand: 23. Dezember 2026</p>
        </div>
      </div>
    </>
  );
}
