import { isPlaceholder, nav, site } from "@/config/site";
import { LogoMark } from "./Logo";
import { Val } from "./Val";

export function Footer() {
  const { email, phone } = site.contact;
  const { instagram } = site.social;
  return (
    <footer className="site-footer">
      <div className="wrap site-footer__grid">
        <div>
          <p className="site-footer__brand">
            <LogoMark size={22} /> {site.name}
          </p>
          <p className="site-footer__note">{site.region.areas.join(" · ")}</p>
          <ul className="site-footer__links site-footer__contact">
            <li>{isPlaceholder(phone) ? <Val v={phone} /> : <a href={`tel:${phone.replace(/[^0-9+]/g, "")}`}>{phone}</a>}</li>
            <li>{isPlaceholder(email) ? <Val v={email} /> : <a href={`mailto:${email}`}>{email}</a>}</li>
          </ul>
        </div>
        <nav aria-label="Fußnavigation">
          <ul className="site-footer__links">
            <li>
              <a href="/leistungen/">Alle Leistungen</a>
            </li>
            {nav
              .filter((n) => n.label !== "Leistungen")
              .map((n) => (
                <li key={n.href}>
                  <a href={n.href}>{n.label}</a>
                </li>
              ))}
          </ul>
        </nav>
        <ul className="site-footer__links">
          <li>
            <a href="/impressum/">Impressum</a>
          </li>
          <li>
            <a href="/datenschutz/">Datenschutz</a>
          </li>
          <li>
            <a href={instagram.url} rel="noopener">
              Instagram: @{instagram.handle}
            </a>
          </li>
        </ul>
      </div>
      <div className="wrap">
        <div className="site-footer__base">
          <span>
            © {new Date().getFullYear()} {site.name}
          </span>
          <span>Keine Cookies, kein Tracking.</span>
        </div>
      </div>
    </footer>
  );
}
