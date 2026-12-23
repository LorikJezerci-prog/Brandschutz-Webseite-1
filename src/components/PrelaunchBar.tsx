import { launch, prelaunch, site } from "@/config/site";

/** Hinweisleiste ganz oben. Text: `site.announcement` in src/config/site.ts */
export function PrelaunchBar() {
  const note = prelaunch
    ? { strong: `Start am ${launch.startLabel}.`, text: "Terminanfragen für Dezember und 2027 nehme ich schon jetzt entgegen." }
    : site.announcement;
  if (!note) return null;
  return (
    <aside className="prelaunch" aria-label="Aktueller Hinweis">
      <a href="/kontakt/">
        <strong>{note.strong}</strong> {note.text}
      </a>
    </aside>
  );
}
