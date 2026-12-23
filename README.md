# Website Brandschutz Ried

Next.js 16 (App Router), React 19, TypeScript, reines CSS mit Design-Tokens.
Schlicht in Rettungsgrün (#0A6B44, Logofarbe) und Weiß. Kein Animations-Framework;
die kleinen Verhaltensweisen (Menü, Fluchtweg-Leiste, „nach oben“, Countdown,
Schnellcheck) stehen in `src/lib/site-runtime.ts`.

## Starten

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # Tests: Formular (Browser-Prüfung und echtes kontakt.php, falls PHP da ist), Schnellcheck
npm run build && npm start
npm run check:launch   # listet alle offenen Platzhalter vor der Veröffentlichung
```

## Wo was geändert wird

| Was | Datei |
| --- | --- |
| Firmenname, Kontakt, Impressumsdaten, Qualifikationen | `src/config/site.ts` |
| Leistungen freischalten (Lehrgang bestanden usw.) | `capabilities` in `src/config/site.ts` |
| Texte und Inhalte der Leistungen | `src/config/services.ts` |
| Farben, Schrift, Abstände | `src/app/styles/tokens.css` |
| Zeichnungen (SVG, später durch Fotos ersetzbar) | `src/components/Illustration.tsx` |
| Logo | `src/components/Logo.tsx`, `src/app/icon.svg`, `src/app/apple-icon.png` |
| Vorschaubild beim Teilen des Links | `src/app/opengraph-image.png` |
| Themen im Formular | `mainTopics` in `src/lib/contact/validate.ts` |
| Hinweisleiste ganz oben, Antwortzeit | `announcement`, `responseTime` in `src/config/site.ts` |
| „Was ich vermittle und was ich nicht mache“ | `src/components/home/Scope.tsx` |
| Schnellcheck (Regeln) | `src/lib/quick-check.ts` |

Platzhalter werden mit `ph("…")` angelegt, auf der Seite gelb gestrichelt markiert und von
`npm run check:launch` gemeldet. Solange `site.indexable = false` ist, sperrt `robots.txt`
alle Suchmaschinen.

## Hosting und Kontaktformular

Statischer Export (`output: "export"`) für all-inkl. `npm run build` erzeugt den Ordner `out/`.
Das Formular schickt an `public/kontakt.php`. Grundsatz: Das Skript meldet nie Erfolg, wenn keine Mail
verschickt wurde. Greift Spamschutz oder klappt der Versand nicht, bekommt der Kunde Telefonnummer und E-Mail
genannt. Schutz: verstecktes Feld, Mindestdauer (im Browser gemessen), Herkunftsprüfung und höchstens
20 Mails pro Stunde. IP-Adressen speichert das Skript nicht. Absender ist `info@brandschutz-ried.de`.
Regeln und Texte stehen doppelt (`src/lib/contact/` für den Browser, `kontakt.php` für den Server);
`tests/kontakt-php.test.ts` prüft, dass beide gleich entscheiden. Neue Leistung: auch in `TOPICS` in
`kontakt.php` eintragen, sonst schlägt der Test fehl.
Sicherheits-Header (auch die Inhaltsrichtlinie „nur eigene Domain“) und HTTPS/www-Weiterleitung: `public/.htaccess`.

## Cookies und Datenschutz

Die Seite setzt keine Cookies, speichert nichts im Browser und lädt nichts von Dritten; deshalb braucht sie
keinen Cookie-Hinweis. Das ändert sich mit Google Ads, Analytics, Karten, eingebetteten Videos oder einem
Terminbuchungs-Dienst: dann vorher Einwilligung einbauen, Datenschutzerklärung ergänzen und die
Inhaltsrichtlinie in `.htaccess` anpassen.

Haftpflicht: `legal.insuranceStart` in `src/config/site.ts` zeigt den Beginn des Schutzes im Impressum. Nach
Beginn auf `null` setzen.

Hochladen: GitHub Action `.github/workflows/deploy-allinkl.yml` nach jedem Push (FTPS, Secrets
`FTP_SERVER`, `FTP_USERNAME`, `FTP_PASSWORD`).

Vorstart-Modus: Solange `launch.courseCertificate = false` ist, zeigt die Seite den Starttermin,
die Ausbildung als „Abschluss 12/2026“ und blendet Versicherer und USt-IdNr. aus, wenn sie `null` sind.

## Erweiterungen

Buchbare Termine, Downloads und ein Schulungskatalog sind in `site.features` vorgesehen,
aber bewusst nicht als Attrappen eingebaut.
