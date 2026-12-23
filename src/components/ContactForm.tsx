"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { site, text } from "@/config/site";
import { contactMessages } from "@/lib/contact/messages";
import {
  limits,
  mainTopics,
  otherTopic,
  topicTitle,
  validateContact,
  type ContactField,
  type FieldErrors,
} from "@/lib/contact/validate";
import { mergeIntoMessage, QUICKCHECK_EVENT, type QuickCheckDetail } from "@/lib/quick-check";

type State =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "success"; reachedBy: string }
  | { kind: "error"; message: string; errors: FieldErrors; undelivered: boolean };

const fieldLabels: Record<ContactField, string> = {
  service: "Thema",
  message: "Nachricht",
  name: "Name",
  email: "E-Mail oder Telefon",
  phone: "Telefon",
  company: "Unternehmen",
  location: "Ort",
  staff: "Beschäftigte",
  reach: "Erreichbarkeit",
};
const order = Object.keys(fieldLabels) as ContactField[];

/** Ganze Anfrage als vorbereitete E-Mail, falls der Versand scheitert. So muss niemand etwas neu tippen. */
function mailtoLink(d: Record<string, string>) {
  const topic = topicTitle(d.service ?? "") || "Allgemeine Anfrage";
  const rows = [
    ["Name", d.name],
    ["Telefon", d.phone],
    ["Unternehmen", d.company],
    ["Ort", d.location],
    ["Beschäftigte", d.staff],
    ["Erreichbar", d.reach],
  ].filter(([, v]) => v);
  const body = [d.message, "", ...rows.map(([k, v]) => `${k}: ${v}`)].join("\r\n").trim();
  return `mailto:${text(site.contact.email)}?subject=${encodeURIComponent(`Anfrage: ${topic}`)}&body=${encodeURIComponent(body)}`;
}

export function ContactForm() {
  const [state, setState] = useState<State>({ kind: "idle" });
  const [service, setService] = useState("");
  /** Leistung aus dem Link ?leistung=…, wenn sie nicht zu den Hauptthemen gehört */
  const [extraTopic, setExtraTopic] = useState<{ value: string; label: string } | null>(null);
  const [mailto, setMailto] = useState("");
  /** Zählt fehlgeschlagene Versuche; nur dann springt der Fokus zur Meldung, nicht beim Tippen */
  const [attempts, setAttempts] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);
  const summaryRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const openedAt = useRef(0);

  useEffect(() => {
    // Laufzeit statt Uhrzeit: funktioniert auch, wenn die Uhr des Geräts falsch geht
    openedAt.current = performance.now();

    const wanted = new URLSearchParams(window.location.search).get("leistung");
    const title = wanted ? topicTitle(wanted) : "";
    if (wanted && title) {
      if (![...mainTopics, otherTopic].some((t) => t.value === wanted)) setExtraTopic({ value: wanted, label: title });
      setService(wanted);
    }

    // Ergebnis des Schnellchecks übernehmen, ohne eigenen Text zu überschreiben
    const onCheck = (e: Event) => {
      const form = formRef.current;
      if (!form) return;
      const { text: result, staff } = (e as CustomEvent<QuickCheckDetail>).detail;
      const message = form.elements.namedItem("message") as HTMLTextAreaElement;
      message.value = mergeIntoMessage(message.value, result);
      const staffField = form.elements.namedItem("staff") as HTMLInputElement;
      if (staff) staffField.value = staff;
    };
    window.addEventListener(QUICKCHECK_EVENT, onCheck);
    return () => window.removeEventListener(QUICKCHECK_EVENT, onCheck);
  }, []);

  const succeeded = state.kind === "success";
  useEffect(() => {
    if (succeeded) successRef.current?.focus();
  }, [succeeded]);
  useEffect(() => {
    if (attempts) summaryRef.current?.focus();
  }, [attempts]);

  const errors = state.kind === "error" ? state.errors : {};
  const sending = state.kind === "sending";

  /** Fehler verschwindet, sobald im Feld etwas geändert wird */
  const clearError = (...names: ContactField[]) => {
    if (state.kind !== "error" || !names.some((n) => state.errors[n])) return;
    const rest = { ...state.errors };
    names.forEach((n) => delete rest[n]);
    setState(Object.keys(rest).length ? { ...state, errors: rest } : { kind: "idle" });
  };

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (sending) return;
    const failed = (message: string, errs: FieldErrors = {}, undelivered = true) => {
      setState({ kind: "error", message, errors: errs, undelivered });
      setAttempts((n) => n + 1);
    };
    const form = e.currentTarget;
    const payload = Object.fromEntries(new FormData(form).entries()) as Record<string, string>;
    const checked = validateContact(payload);
    if (!checked.data) {
      failed(contactMessages.invalid, checked.errors, false);
      return;
    }
    setMailto(mailtoLink(payload));
    setState({ kind: "sending" });
    payload._ms = String(Math.round(performance.now() - openedAt.current));
    try {
      const res = await fetch(form.action, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(payload),
      });
      const body = await res.json().catch(() => ({}));
      if (res.ok && body.ok === true) {
        setState({ kind: "success", reachedBy: checked.data.email || checked.data.phone });
        return;
      }
      const code = String(body.code ?? "failed");
      failed(contactMessages[code] ?? contactMessages.failed, body.errors ?? {}, code !== "invalid" && code !== "schnell");
    } catch {
      failed(contactMessages.offline);
    }
  }

  if (state.kind === "success") {
    return (
      <div className="form-result form-result--ok" role="status" tabIndex={-1} ref={successRef} id="formular">
        <p className="form-result__title">Vielen Dank, Ihre Anfrage ist angekommen.</p>
        <p>
          Ich melde mich {site.responseTime} bei Ihnen: <strong>{state.reachedBy}</strong>
        </p>
        <p>Stimmt die Angabe nicht? Dann senden Sie die Anfrage bitte noch einmal oder rufen Sie an: {text(site.contact.phone)}.</p>
        <button
          type="button"
          className="btn btn--ghost"
          onClick={() => {
            setService("");
            setState({ kind: "idle" });
          }}
        >
          Weitere Anfrage stellen
        </button>
      </div>
    );
  }

  const field = (name: ContactField, hint = false) => {
    const by = [hint && "h-kontaktweg", errors[name] && `e-${name}`].filter(Boolean).join(" ");
    return {
      name,
      id: `f-${name}`,
      maxLength: limits[name],
      "aria-invalid": errors[name] ? (true as const) : undefined,
      "aria-describedby": by || undefined,
    };
  };
  const err = (name: ContactField) =>
    errors[name] ? (
      <p className="field__error" id={`e-${name}`}>
        {errors[name]}
      </p>
    ) : null;

  const topics = [...mainTopics, ...(extraTopic ? [extraTopic] : []), otherTopic];
  const wrong = order.filter((n) => errors[n]);

  return (
    <form className="form" action="/kontakt.php" method="post" onSubmit={onSubmit} id="formular" ref={formRef} noValidate>
      <div ref={summaryRef} tabIndex={-1} className="form__status">
        {state.kind === "error" && (
          <div className="form-result form-result--error" role="alert">
            <p className="form-result__title">
              {wrong.length ? "Fast fertig. Bitte noch einmal schauen:" : "Ihre Anfrage wurde noch nicht gesendet."}
            </p>
            {wrong.length ? (
              <ul>
                {wrong.map((n) => (
                  <li key={n}>
                    <a
                      href={`#f-${n}`}
                      onClick={(e) => {
                        e.preventDefault();
                        document.getElementById(`f-${n}`)?.focus();
                      }}
                    >
                      {fieldLabels[n]}
                    </a>
                    : {errors[n]}
                  </li>
                ))}
              </ul>
            ) : (
              <p>{state.message}</p>
            )}
            {state.undelivered && (
              <p>
                <a href={mailto}>Anfrage stattdessen als E-Mail öffnen</a>. Ihr Text ist dort schon eingetragen.
              </p>
            )}
          </div>
        )}
      </div>

      <fieldset className="form__group">
        <legend>Worum geht es?</legend>
        <div className="choices" id="f-service" tabIndex={-1}>
          {topics.map((t) => (
            <label key={t.value} className="choice">
              <input
                type="radio"
                name="service"
                value={t.value}
                checked={service === t.value}
                onChange={() => {
                  setService(t.value);
                  clearError("service", "message");
                }}
              />
              <span>{t.label}</span>
            </label>
          ))}
        </div>
        {err("service")}
        <div className="field">
          <label htmlFor="f-message">
            Ihre Nachricht {service && service !== otherTopic.value && <span className="field__opt">freiwillig</span>}
          </label>
          <textarea
            {...field("message")}
            rows={4}
            placeholder="Zum Beispiel: 40 Beschäftigte, zwei Schichten, im März kommt die Gefahrenverhütungsschau."
            onInput={() => clearError("message")}
          />
          {err("message")}
        </div>
      </fieldset>

      <fieldset className="form__group">
        <legend>Wie erreiche ich Sie?</legend>
        <div className="form__grid">
          <div className="field field--full">
            <label htmlFor="f-name">Name</label>
            <input {...field("name")} type="text" autoComplete="name" required onInput={() => clearError("name")} />
            {err("name")}
          </div>
          <div className="field">
            <label htmlFor="f-email">E-Mail</label>
            <input
              {...field("email", true)}
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              onInput={() => clearError("email")}
            />
            {err("email")}
          </div>
          <div className="field">
            <label htmlFor="f-phone">Telefon</label>
            <input {...field("phone", true)} type="tel" autoComplete="tel" onInput={() => clearError("phone", "email")} />
            {err("phone")}
          </div>
        </div>
        <p className="form__hint" id="h-kontaktweg">
          E-Mail oder Telefon, eins von beiden genügt.
        </p>
      </fieldset>

      <fieldset className="form__group form__group--optional">
        <legend>
          Hilft beim Angebot <span className="field__opt">freiwillig</span>
        </legend>
        <div className="form__grid">
          <div className="field">
            <label htmlFor="f-company">Unternehmen</label>
            <input {...field("company")} type="text" autoComplete="organization" onInput={() => clearError("company")} />
            {err("company")}
          </div>
          <div className="field">
            <label htmlFor="f-location">Ort des Objekts</label>
            <input {...field("location")} type="text" autoComplete="off" placeholder="z. B. Lampertheim" onInput={() => clearError("location")} />
            {err("location")}
          </div>
          <div className="field">
            <label htmlFor="f-staff">Beschäftigte</label>
            <input {...field("staff")} type="text" inputMode="numeric" autoComplete="off" placeholder="z. B. 25" onInput={() => clearError("staff")} />
            {err("staff")}
          </div>
          <div className="field">
            <label htmlFor="f-reach">Am besten erreichbar</label>
            <input {...field("reach")} type="text" autoComplete="off" placeholder="z. B. vormittags" onInput={() => clearError("reach")} />
            {err("reach")}
          </div>
        </div>
      </fieldset>

      {/* Spamschutz: für Menschen unsichtbar, muss leer bleiben */}
      <div className="hp" aria-hidden="true">
        <label htmlFor="f-leer">Dieses Feld bitte leer lassen</label>
        <input id="f-leer" name="bitte_leer_lassen" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <input type="hidden" name="_ms" defaultValue="" />

      <div className="form__actions">
        <button className="btn btn--primary btn--large" type="submit" aria-disabled={sending || undefined}>
          {sending ? "Wird gesendet …" : "Anfrage senden"}
        </button>
        <p className="form__privacy">
          Unverbindlich. Ich antworte {site.responseTime} und nutze Ihre Angaben nur für diese Anfrage. Details stehen in der{" "}
          <a href="/datenschutz/#kontakt">Datenschutzerklärung</a>.
        </p>
      </div>
    </form>
  );
}
