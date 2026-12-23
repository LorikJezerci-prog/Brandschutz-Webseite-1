/**
 * Kleine Verhaltensweisen der Seite, ohne Abhängigkeiten. Ohne JavaScript
 * bleibt alles bedienbar; diese Funktionen ergänzen nur.
 *
 * - Mobiles Menü schließt nach Klick und mit Escape.
 * - Fluchtweg-Leiste unter der Kopfzeile zeigt den Lesefortschritt.
 * - Rettungszeichen „nach oben“ erscheint nach dem ersten Bildschirm, aber nicht über dem Formular.
 * - Schnellcheck wertet bei jeder Eingabe neu aus und gibt sein Ergebnis auf Klick
 *   an das Kontaktformular weiter.
 */

import { answersAsText, evaluate, QUICKCHECK_EVENT, type Answers, type QuickCheckDetail } from "./quick-check";

export function initSiteRuntime(doc: Document = document): () => void {
  const cleanups: (() => void)[] = [];
  initNav(doc, cleanups);
  initScroll(doc, cleanups);
  initQuickCheck(doc, cleanups);
  return () => cleanups.forEach((c) => c());
}

function initNav(doc: Document, cleanups: (() => void)[]) {
  const menu = doc.querySelector<HTMLDetailsElement>("[data-menu]");
  if (!menu) return;
  const onClick = (e: Event) => {
    if ((e.target as HTMLElement).closest("a")) menu.open = false;
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Escape" && menu.open) {
      menu.open = false;
      menu.querySelector("summary")?.focus();
    }
  };
  menu.addEventListener("click", onClick);
  doc.addEventListener("keydown", onKey);
  cleanups.push(() => {
    menu.removeEventListener("click", onClick);
    doc.removeEventListener("keydown", onKey);
  });
}

function initScroll(doc: Document, cleanups: (() => void)[]) {
  const win = doc.defaultView ?? window;
  const bar = doc.querySelector<HTMLElement>("[data-progress]");
  const top = doc.querySelector<HTMLElement>("[data-totop]");
  const contact = doc.querySelector<HTMLElement>(".contact__form");
  let frame = 0;
  const update = () => {
    frame = 0;
    const max = doc.documentElement.scrollHeight - win.innerHeight;
    const p = max > 0 ? Math.min(1, Math.max(0, win.scrollY / max)) : 0;
    bar?.style.setProperty("--p", p.toFixed(4));
    const form = contact?.getBoundingClientRect();
    const overForm = !!form && form.top < win.innerHeight && form.bottom > win.innerHeight - 90;
    top?.classList.toggle("is-visible", win.scrollY > win.innerHeight * 0.9 && !overForm);
  };
  const onScroll = () => {
    if (!frame) frame = win.requestAnimationFrame(update);
  };
  update();
  win.addEventListener("scroll", onScroll, { passive: true });
  win.addEventListener("resize", onScroll);
  cleanups.push(() => {
    win.removeEventListener("scroll", onScroll);
    win.removeEventListener("resize", onScroll);
    if (frame) win.cancelAnimationFrame(frame);
  });
}

function initQuickCheck(doc: Document, cleanups: (() => void)[]) {
  const root = doc.querySelector<HTMLElement>("[data-quickcheck]");
  const form = root?.querySelector("form");
  const list = root?.querySelector<HTMLElement>("[data-hints]");
  if (!form || !list) return;
  const read = (): Answers => {
    const f = form.elements as HTMLFormControlsCollection & Record<string, HTMLInputElement>;
    return {
      staff: f.staff.value,
      floors: f.floors.checked,
      visitors: f.visitors.checked,
      hazard: f.hazard.checked,
      bso: f.bso.checked,
      briefed: f.briefed.checked,
    };
  };
  const render = () => {
    list.replaceChildren(
      ...evaluate(read()).map((h) => {
        const li = doc.createElement("li");
        li.className = `hint hint--${h.tone}`;
        const t = doc.createElement("p");
        t.className = "hint__title";
        t.textContent = h.title;
        const d = doc.createElement("p");
        d.className = "hint__text";
        d.textContent = h.text;
        li.append(t, d);
        return li;
      }),
    );
  };
  const onSubmit = (e: Event) => e.preventDefault();
  const send = root?.querySelector<HTMLElement>("[data-check-send]");
  const onSend = () => {
    const a = read();
    const detail: QuickCheckDetail = { text: answersAsText(a), staff: a.staff };
    (doc.defaultView ?? window).dispatchEvent(new CustomEvent(QUICKCHECK_EVENT, { detail }));
  };
  send?.addEventListener("click", onSend);
  form.addEventListener("input", render);
  form.addEventListener("change", render);
  form.addEventListener("submit", onSubmit);
  render();
  cleanups.push(() => {
    send?.removeEventListener("click", onSend);
    form.removeEventListener("input", render);
    form.removeEventListener("change", render);
    form.removeEventListener("submit", onSubmit);
  });
}
