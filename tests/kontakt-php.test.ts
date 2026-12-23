/**
 * Prüft das echte Formularskript public/kontakt.php gegen einen lokalen PHP-Server.
 * Verschickt nichts: Statt des Mailprogramms läuft ein kleines Skript, das die Mail in einen Ordner legt.
 * Ohne installiertes PHP werden diese Tests übersprungen (auf GitHub ist PHP vorhanden).
 */
import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { services } from "@/config/services";
import { site, text } from "@/config/site";
import { contactMessages } from "@/lib/contact/messages";
import { validateContact } from "@/lib/contact/validate";

/** Auf der Website mit festem Leerzeichen („2 Werktage“ bricht nicht um), in der Mail mit normalem */
const responseTime = site.responseTime.replace(/\u00a0/g, " ");
const hasPhp = spawnSync("php", ["-v"]).status === 0;
const PORT = 18000 + Math.floor(Math.random() * 2000);
const url = `http://127.0.0.1:${PORT}/kontakt.php`;
const dir = mkdtempSync(path.join(tmpdir(), "bsr-test-"));
const mails = path.join(dir, "mails");
const temp = path.join(dir, "tmp");
let server: ChildProcess;

type Fields = Record<string, unknown>;
const ok: Fields = { service: "brandschutzhelfer", message: "Für 40 Leute.", name: "Erika Muster", email: "erika@example.de", _ms: "30000" };

const post = async (fields: Fields, headers: Record<string, string> = {}) => {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json", ...headers },
    body: JSON.stringify(fields),
  });
  return { status: res.status, body: (await res.json()) as { ok: boolean; code?: string; message?: string; errors?: Record<string, string> } };
};
const inbox = () => readdirSync(mails).sort().map((f) => readFileSync(path.join(mails, f), "utf8"));
const decodeQp = (s: string) =>
  Buffer.from(s.replace(/=\r?\n/g, "").replace(/=([0-9A-F]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16))), "latin1").toString("utf8");
const parse = (raw: string) => {
  const [head, ...rest] = raw.split(/\r?\n\r?\n/);
  // Betreff wie ein Mailprogramm lesen: Zeilen zusammenfügen, Leerraum zwischen kodierten Wörtern entfernen, dekodieren
  const line = head.replace(/\r?\n[ \t]+/g, " ").match(/^Subject: (.*)$/m)?.[1] ?? "";
  const subject = line
    .replace(/\?=\s+=\?/g, "?==?")
    .replace(/=\?UTF-8\?B\?([^?]+)\?=/g, (_, b64) => Buffer.from(b64, "base64").toString("utf8"));
  return { head, subject, body: decodeQp(rest.join("\n\n")) };
};

describe.skipIf(!hasPhp)("kontakt.php", () => {
  beforeAll(async () => {
    mkdirSync(mails);
    mkdirSync(temp);
    const fake = path.join(dir, "sendmail.sh");
    writeFileSync(fake, `#!/bin/sh\ncat > "${mails}/$(date +%s%N).eml"\n`);
    chmodSync(fake, 0o755);
    server = spawn("php", ["-d", `sendmail_path=${fake}`, "-d", `sys_temp_dir=${temp}`, "-S", `127.0.0.1:${PORT}`, "-t", path.resolve(__dirname, "../public")], { stdio: "ignore" });
    for (let i = 0; i < 50; i++) {
      if (await fetch(url).then(() => true, () => false)) return;
      await new Promise((r) => setTimeout(r, 100));
    }
    throw new Error("PHP-Server startet nicht");
  });
  afterAll(() => void server?.kill());

  it("stellt eine Anfrage lesbar zu", async () => {
    const long = "Wir haben ein größeres Lager mit Büros und möchten eine Begehung. ".repeat(30).trim();
    const res = await post({ ...ok, name: "Jürgen Groß", company: "Müller & Söhne GmbH", location: "Bürstadt", staff: "40", reach: "vormittags", phone: "06206 123456", message: `${long}\nZweite Zeile` });
    expect(res).toMatchObject({ status: 200, body: { ok: true } });
    const raw = inbox().at(-1)!;
    const mail = parse(raw);
    expect(mail.subject).toBe("Anfrage: Brandschutzhelfer-Ausbildung – Müller & Söhne GmbH, Bürstadt");
    for (const part of [long, "Zweite Zeile", "Jürgen Groß", "06206 123456", "vormittags", responseTime]) expect(mail.body).toContain(part);
    expect(mail.body).toMatch(/Beschäftigte: +40\n/);
    expect(mail.head).toMatch(/Reply-To: =\?UTF-8\?B\?[^?]+\?= <erika@example\.de>/);
    expect(Math.max(...raw.split(/\r?\n/).map((l) => l.length))).toBeLessThan(200);
  });

  it("nimmt Anfragen nur mit Telefonnummer an und bittet dann um Rückruf", async () => {
    const n = inbox().length;
    expect((await post({ service: "externer-brandschutzbeauftragter", name: "Al", phone: "06206 123456", _ms: "9000" })).body.ok).toBe(true);
    expect(inbox().length).toBe(n + 1);
    const mail = parse(inbox().at(-1)!);
    expect(mail.head).not.toMatch(/Reply-To/i);
    expect(mail.body).toContain("bitte anrufen");
  });

  it("entscheidet genauso wie das Formular im Browser", async () => {
    const cases: Fields[] = [
      {},
      { ...ok, name: "" },
      { ...ok, email: "" },
      { ...ok, email: "erika@example" },
      { ...ok, email: "a b@example.de" },
      { ...ok, email: "x@y.de,z@y.de" },
      { ...ok, phone: "abc" },
      { ...ok, phone: "12 3" },
      { ...ok, service: "shop" },
      { ...ok, service: "", message: "" },
      { ...ok, service: "sonstiges", message: "ab" },
      { ...ok, message: "x".repeat(4001) },
      { ...ok, name: "x".repeat(101) },
      { ...ok, company: "ü".repeat(151) },
      { ...ok, location: "x".repeat(151) },
      { ...ok, staff: "viele" },
      { ...ok, reach: "x".repeat(101) },
    ];
    for (const c of cases) {
      const js = validateContact(c).errors;
      const php = await post(c);
      expect(php.status, JSON.stringify(c).slice(0, 80)).toBe(422);
      expect(php.body.errors).toEqual(js);
    }
  });

  it("sagt ehrlich, wenn der Spamschutz greift, und verschickt dann nichts", async () => {
    const n = inbox().length;
    expect((await post({ ...ok, bitte_leer_lassen: "https://spam.example" })).body).toMatchObject({ ok: false, code: "spam" });
    expect((await post({ ...ok, _ms: "300" })).body).toMatchObject({ ok: false, code: "schnell" });
    expect(inbox().length).toBe(n);
  });

  it("lehnt fremde Seiten ab", async () => {
    expect((await post(ok, { Origin: "https://boese.example" })).status).toBe(403);
    expect((await post(ok, { Origin: "https://www.brandschutz-ried.de" })).status).toBe(200);
  });

  it("lässt keine zusätzlichen Kopfzeilen einschleusen", async () => {
    await post({ ...ok, name: 'Erika"\r\nBcc: opfer@example.de', company: "Firma\r\nBcc: opfer@example.de" });
    expect(parse(inbox().at(-1)!).head).not.toMatch(/^Bcc:/im);
  });

  it("funktioniert ohne JavaScript", async () => {
    const send = (f: Record<string, string>) => fetch(url, { method: "POST", redirect: "manual", body: new URLSearchParams(f) });
    const good = await send({ service: "brandschutzordnung", name: "Al", email: "a@b.de", _ms: "" });
    expect([good.status, good.headers.get("location")]).toEqual([303, "/kontakt/danke/"]);
    const bad = await send({ name: "<b>", _ms: "" });
    const html = await bad.text();
    expect(bad.status).toBe(422);
    expect(html).toContain("noch nicht gesendet");
    expect(html).not.toContain("<b>");
  });

  it("speichert keine IP-Adressen und räumt die alten Zähler weg", async () => {
    mkdirSync(path.join(temp, "bsr-kontakt"));
    writeFileSync(path.join(temp, "bsr-kontakt", "alter-ip-hash"), "1");
    await post(ok);
    expect(existsSync(path.join(temp, "bsr-kontakt"))).toBe(false);
    expect(readdirSync(temp)).toEqual(["bsr-kontakt-zaehler"]);
    expect(readFileSync(path.join(temp, "bsr-kontakt-zaehler"), "utf8")).toMatch(/^[0-9\n]+$/);
  });

  it("begrenzt die Zahl der Mails pro Stunde und nennt dann Telefon und E-Mail", async () => {
    let last = await post(ok);
    for (let i = 0; i < 25 && last.body.ok; i++) last = await post(ok);
    expect(last.status).toBe(429);
    expect(last.body.message).toContain(text(site.contact.phone));
    expect(inbox().length).toBeLessThanOrEqual(20);
  });

  it("nutzt dieselben Namen und Texte wie die Website", () => {
    const php = readFileSync(path.resolve(__dirname, "../public/kontakt.php"), "utf8");
    for (const s of services) expect(php).toMatch(new RegExp(`'${s.slug}'\\s*=> '${s.title}'`));
    expect(php).toContain(`'${responseTime}'`);
    expect(php).toContain(`'${text(site.contact.phone)}'`);
    for (const [code, message] of Object.entries(contactMessages)) if (code !== "offline") expect(php).toContain(message.split(" Bitte rufen Sie an")[0]);
  });
});
