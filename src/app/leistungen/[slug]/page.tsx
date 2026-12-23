import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Illustration } from "@/components/Illustration";
import { Nb } from "@/components/Nb";
import { groups, serviceBySlug, services, startPackages } from "@/config/services";
import { isPlaceholder, site } from "@/config/site";

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const s = serviceBySlug((await params).slug);
  if (!s) return {};
  // Ort im Titel und in der Beschreibung hilft bei der lokalen Suche, solange beides kurz genug bleibt
  const local = `${s.summary} Für Betriebe in Lampertheim, an der Bergstraße und im Rhein-Neckar-Raum.`;
  return {
    title: s.title.length <= 40 ? `${s.title} · Lampertheim und Umgebung` : s.title,
    description: local.length <= 185 ? local : s.summary,
    alternates: { canonical: `/leistungen/${s.slug}/` },
  };
}

export default async function ServicePage({ params }: { params: Promise<Params> }) {
  const s = serviceBySlug((await params).slug);
  if (!s) notFound();
  const partner = s.group === "partner";
  // Passende Leistungen: erst aus derselben Gruppe, dann die drei Einstiege
  const others = [...services.filter((o) => o.group === s.group), ...services.filter((o) => startPackages.some((p) => p.slug === o.slug))]
    .filter((o, i, all) => o.slug !== s.slug && all.indexOf(o) === i)
    .slice(0, 4);
  const { phone } = site.contact;
  const trail = [
    ["Start", "/"],
    ["Leistungen", "/leistungen/"],
    [s.title, `/leistungen/${s.slug}/`],
  ];
  const breadcrumbs = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map(([name, path], i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: new URL(path, site.url).toString(),
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbs) }} />
      <section className="detail-hero" aria-labelledby="detail-title">
        <div className="wrap detail-hero__grid">
          <div>
            <nav className="crumbs" aria-label="Sie sind hier">
              <a href="/">Start</a> / <a href="/leistungen/">Leistungen</a> / {groups[s.group].title}
            </nav>
            {partner && (
              <span className="badge badge--partner">
                <span className="badge__dot" aria-hidden="true" />
                Prüfung durch Fachbetrieb
              </span>
            )}
            <h1 id="detail-title">{s.title}</h1>
            <p className="detail-hero__lead">
              <Nb>{s.summary}</Nb>
            </p>
          </div>
          <div className="detail-hero__media">
            <Illustration motif={s.motif} />
          </div>
        </div>
      </section>

      <div className="detail-body">
        <div className="wrap detail-body__grid">
          <div>
            <section aria-labelledby="why">
              <h2 id="why">Worum es geht</h2>
              <p>
                <Nb>{s.why}</Nb>
              </p>
            </section>
            <section aria-labelledby="tasks">
              <h2 id="tasks">{partner ? "Was ich übernehme" : "Was dazugehört"}</h2>
              <ul className="ticks">
                {s.tasks.map((t) => (
                  <li key={t}>
                    <Nb>{t}</Nb>
                  </li>
                ))}
              </ul>
            </section>
            <section aria-labelledby="benefit">
              <h2 id="benefit">Ihr Nutzen</h2>
              <p>{s.benefit}</p>
            </section>
            <p className="basis">
              <span>Grundlage</span>
              <Nb>{s.basis}</Nb>
            </p>
            {s.boundaries.length > 0 && (
              <section aria-labelledby="bounds">
                <h2 id="bounds">Abgrenzung</h2>
                <div className="boundary">
                  {s.boundaries.map((b) => (
                    <p key={b}>
                      <Nb>{b}</Nb>
                    </p>
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside className="aside-cta" aria-label="Anfrage">
            <h2>Anfrage stellen</h2>
            <p>Name, Telefonnummer oder E-Mail genügen. Ich melde mich {site.responseTime}.</p>
            <a className="btn btn--primary" href={`/kontakt/?leistung=${s.slug}#formular`}>
              Unverbindlich anfragen
            </a>
            {!isPlaceholder(phone) && (
              <p>
                Lieber gleich sprechen? <a href={`tel:${phone.replace(/[^0-9+]/g, "")}`}>{phone}</a>
              </p>
            )}
            <div className="aside-cta__more">
              <h3>Passt dazu</h3>
              <ul>
                {others.map((o) => (
                  <li key={o.slug}>
                    <a href={`/leistungen/${o.slug}/`}>{o.title}</a>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
