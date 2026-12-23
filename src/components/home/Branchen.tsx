interface Branche {
  title: string;
  why: string;
  /** Empfohlener Einstieg mit Link zur passenden Leistung */
  start: string;
  slug: string;
}

const branchen: Branche[] = [
  {
    title: "Pflegeheime und Senioreneinrichtungen",
    why: "Viele Bewohner können sich nicht selbst in Sicherheit bringen. Eine Räumung braucht hier mehr Helfer und mehr Übung.",
    start: "Evakuierungshelfer und Räumungsübung",
    slug: "evakuierungshelfer",
  },
  {
    title: "Logistik, Lager und Hallenmieter",
    why: "Große Brandlasten, Stapler und Ladezonen für Akkus. Mieter in geteilten Hallen haben oft keinen eigenen Brandschutzbeauftragten.",
    start: "Brandschutzhelfer und Begehung der Ladezonen",
    slug: "brandschutzhelfer",
  },
  {
    title: "Metall, Möbel und Verpackung",
    why: "Schweißen, Späne, Holzstaub, Lacke und Kartonagen: typischer Mittelstand mit erhöhter Brandgefährdung.",
    start: "Erlaubnisschein für Heißarbeiten",
    slug: "heissarbeiten",
  },
  {
    title: "Gefahrstoffe und Akkus",
    why: "Lösemittel, Gase, Lithium-Akkus und Gefahrstofflager. Hier zählt Erfahrung aus der Werkfeuerwehr, nicht nur aus dem Lehrbuch.",
    start: "Brandschutzteil der Gefährdungsbeurteilung",
    slug: "gefaehrdungsbeurteilung-brandschutz",
  },
  {
    title: "Autohäuser und Werkstätten",
    why: "Kraftstoffe, Öle, Schweißarbeiten und Akkus von E-Autos: Auf engem Raum kommt viel zusammen.",
    start: "Begehung mit Mängelbericht",
    slug: "brandschutzbegehung",
  },
  {
    title: "Praxen, Kitas und Büros",
    why: "Brandschutzhelfer und die jährliche Unterweisung sind Pflicht für jeden Arbeitgeber, auch mit wenigen Beschäftigten.",
    start: "Brandschutzhelfer und Unterweisung im Paket",
    slug: "brandschutzunterweisung",
  },
  {
    title: "Hausverwaltungen",
    why: "Zugestellte Treppenhäuser, Sperrmüll im Kellergang, verkeilte Brandschutztüren: Für die Gemeinschaftsflächen steht die Verwaltung oft mit in der Verantwortung.",
    start: "Begehung der Objekte mit Fotobericht",
    slug: "brandschutzbegehung",
  },
  {
    title: "Baustellen und Umbauten",
    why: "Viele Gewerke, Funkenflug und offene Abschottungen. Besonders heikel wird es, wenn nebenan weitergearbeitet wird.",
    start: "Brandschutz für die Bauphase",
    slug: "brandschutz-auf-baustellen",
  },
];

export function Branchen() {
  return (
    <section id="branchen" className="section section--tint" aria-labelledby="branchen-title">
      <div className="wrap">
        <div className="section-head">
          <p className="kicker">Für wen</p>
          <h2 id="branchen-title" className="section-title">
            Jede Branche brennt anders.
          </h2>
          <p className="section-lead">Darum beginnt die Zusammenarbeit dort, wo bei Ihnen das größte Risiko liegt.</p>
        </div>
        <ul className="branchen">
          {branchen.map((b) => (
            <li key={b.title} className="branche">
              <h3 className="branche__title">{b.title}</h3>
              <p className="branche__why">{b.why}</p>
              <p className="branche__start">
                <span>Guter Einstieg</span>
                <a href={`/leistungen/${b.slug}/`}>{b.start}</a>
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
