import { groups, servicesIn, startPackages, type Group } from "@/config/services";

/** Prüfungen über Fachbetriebe stehen direkt darunter im Abschnitt „Klare Grenzen“ */
const order: Group[] = ["betreuung", "schulung", "dokumente", "baustelle"];
const featured = new Set(startPackages.map((p) => p.slug));

/** Kompakte Liste aller übrigen Leistungen unter den Start-Paketen */
export function MoreServices({ tint = false }: { tint?: boolean }) {
  return (
    <section id="weitere-leistungen" className={`section${tint ? " section--tint" : ""}`} aria-labelledby="more-title">
      <div className="wrap">
        <div className="section-head">
          <p className="kicker">Weitere Leistungen</p>
          <h2 id="more-title" className="section-title">
            Was sonst noch dazugehört.
          </h2>
        </div>
        <div className="more">
          {order.map((g) => {
            const list = servicesIn(g).filter((s) => !featured.has(s.slug));
            if (!list.length) return null;
            return (
              <div key={g}>
                <h3 className="more__title">{groups[g].title}</h3>
                <ul className="more__list">
                  {list.map((s) => (
                    <li key={s.slug}>
                      <a href={`/leistungen/${s.slug}/`}>
                        <span className="more__name">{s.title}</span>
                        <span className="more__short">{s.short}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
        <p className="more__all">
          <a href="/leistungen/">Alle Leistungen im Detail →</a>
        </p>
      </div>
    </section>
  );
}
