<?php
/**
 * Kontaktformular Brandschutz Ried (all-inkl, PHP 8).
 * Nimmt POST von /kontakt/ entgegen, prüft die Angaben und schickt eine E-Mail an
 * das eigene Postfach. Antwortet mit JSON (fetch) oder mit einer Seite (ohne JavaScript).
 *
 * Zwei Grundsätze:
 * 1. Keine Anfrage geht still verloren. Wer „Vielen Dank“ sieht, dessen E-Mail wurde an
 *    den Mailserver übergeben. Auch der Spamschutz meldet sich ehrlich und nennt Telefon und E-Mail.
 * 2. Es werden keine IP-Adressen gespeichert, auch nicht als Hash. Gezählt wird nur, wie viele
 *    Anfragen in der letzten Stunde insgesamt verschickt wurden.
 *
 * Die Prüfregeln stehen auch in src/lib/contact/validate.ts; tests/kontakt-php.test.ts vergleicht beide.
 */
declare(strict_types=1);
mb_internal_encoding('UTF-8');

const TO             = 'info@brandschutz-ried.de';
const FROM           = 'info@brandschutz-ried.de';    // Absender = vorhandenes Postfach (all-inkl verwirft unbekannte lokale Absender)
const PHONE          = '0176 62974724';
const REPLY_WITHIN   = 'innerhalb von 2 Werktagen';
const SITE_HOSTS     = ['www.brandschutz-ried.de', 'brandschutz-ried.de'];
const MIN_FILL_MS    = 2000;
const LIMIT_PER_HOUR = 20;

/** Leistungen mit ihrem Namen (gleich wie src/config/services.ts) */
const TOPICS = [
    'externer-brandschutzbeauftragter'     => 'Externer Brandschutzbeauftragter',
    'brandschutzbegehung'                  => 'Brandschutzbegehung mit Bericht',
    'gefaehrdungsbeurteilung-brandschutz'  => 'Gefährdungsbeurteilung Brandschutz',
    'gefahrenverhuetungsschau'             => 'Gefahrenverhütungsschau vorbereiten und begleiten',
    'feuerloescher-bedarf'                 => 'Feuerlöscher-Bedarfsberechnung',
    'heissarbeiten'                        => 'Heißarbeiten sicher organisieren',
    'brandschutz-auf-baustellen'           => 'Brandschutz auf Baustellen',
    'brandschutzordnung'                   => 'Brandschutzordnung Teil A, B und C',
    'flucht-und-rettungsplaene'            => 'Flucht- und Rettungspläne',
    'brandschutzhelfer'                    => 'Brandschutzhelfer-Ausbildung',
    'evakuierungshelfer'                   => 'Evakuierungshelfer-Schulung',
    'brandschutzunterweisung'              => 'Brandschutzunterweisung',
    'raeumungsuebung'                      => 'Räumungsübung',
    'pruefung-feuerloescher'               => 'Feuerlöscher-Prüfung organisieren',
    'brandschutztueren-feststellanlagen'   => 'Brandschutztüren: Prüffristen und Fachbetriebe',
    'sonstiges'                            => 'Etwas anderes',
];

const DIRECT   = 'Bitte rufen Sie an (' . PHONE . ') oder schreiben Sie an ' . TO . '.';
const MESSAGES = [
    'invalid' => 'Bitte prüfen Sie die markierten Felder.',
    'schnell' => 'Das ging sehr schnell. Bitte senden Sie die Anfrage noch einmal ab.',
    'spam'    => 'Der Spamschutz hat Ihre Anfrage aufgehalten. ' . DIRECT,
    'rate'    => 'Im Moment gehen ungewöhnlich viele Anfragen ein. ' . DIRECT,
    'origin'  => 'Die Anfrage konnte nicht zugeordnet werden. Bitte laden Sie die Seite neu.',
    'format'  => 'Die Anfrage konnte nicht gelesen werden. ' . DIRECT,
    'failed'  => 'Ihre Anfrage konnte gerade nicht zugestellt werden. ' . DIRECT,
];
const STATUS = ['invalid' => 422, 'rate' => 429, 'origin' => 403]; // sonst 400; 5xx könnte der Hoster durch eine eigene Fehlerseite ersetzen

$wantsJson = str_contains($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json')
    || str_contains($_SERVER['CONTENT_TYPE'] ?? '', 'application/json');

function respond(bool $ok, string $code = '', array $errors = []): never {
    global $wantsJson;
    header('Cache-Control: no-store');
    if ($wantsJson) {
        http_response_code($ok ? 200 : (STATUS[$code] ?? 400));
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode($ok ? ['ok' => true] : ['ok' => false, 'code' => $code, 'message' => MESSAGES[$code] ?? MESSAGES['failed'], 'errors' => (object)$errors], JSON_UNESCAPED_UNICODE);
        exit;
    }
    if ($ok) {
        header('Location: /kontakt/danke/', true, 303);
        exit;
    }
    // Ohne JavaScript: Fehler auf einer eigenen kleinen Seite zeigen. „Zurück“ im Browser behält die Eingaben.
    http_response_code(STATUS[$code] ?? 400);
    header('Content-Type: text/html; charset=utf-8');
    header('X-Robots-Tag: noindex');
    $h = fn(string $s): string => htmlspecialchars($s, ENT_QUOTES, 'UTF-8');
    $list = $errors ? '<ul>' . implode('', array_map(fn($t) => '<li>' . $h($t) . '</li>', $errors)) . '</ul>' : '';
    echo '<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
        . '<title>Anfrage noch nicht gesendet · Brandschutz Ried</title>'
        . '<style>body{margin:0;font:17px/1.6 system-ui,Arial,sans-serif;color:#10231a;background:#eef6f1}main{max-width:620px;margin:8vh auto;padding:32px 24px;background:#fff;border-top:5px solid #0a6b44;border-radius:14px}h1{margin:0 0 12px;font-size:1.6rem;line-height:1.2}a{color:#0a6b44}</style>'
        . '<main><h1>Ihre Anfrage wurde noch nicht gesendet.</h1><p>' . $h($errors ? 'Bitte ergänzen Sie:' : (MESSAGES[$code] ?? MESSAGES['failed'])) . '</p>' . $list
        . '<p>Gehen Sie im Browser einen Schritt zurück, dann bleiben Ihre Eingaben erhalten. <a href="/kontakt/#formular">Oder das Formular neu öffnen</a>.</p>'
        . '<p>Direkt erreichbar: Telefon ' . $h(PHONE) . ', E-Mail <a href="mailto:' . $h(TO) . '">' . $h(TO) . '</a></p></main></html>';
    exit;
}

/** Zählt verschickte Anfragen der letzten Stunde (nur Zeitstempel, keine Personendaten). */
function hourlyLimitReached(): bool {
    $fh = @fopen(sys_get_temp_dir() . '/bsr-kontakt-zaehler', 'c+');
    if (!$fh) return false;
    flock($fh, LOCK_EX);
    $now  = time();
    $hits = array_filter(array_map('intval', explode("\n", (string)stream_get_contents($fh))), fn($t) => $t > $now - 3600);
    $full = count($hits) >= LIMIT_PER_HOUR;
    if (!$full) $hits[] = $now;
    ftruncate($fh, 0);
    rewind($fh);
    fwrite($fh, implode("\n", $hits));
    flock($fh, LOCK_UN);
    fclose($fh);
    return $full;
}

/** Name für eine Kopfzeile, sicher eingepackt */
function headerName(string $name): string {
    return preg_match('/^[\x20-\x7E]*$/', $name) ? '"' . addcslashes($name, '"\\') . '"' : mb_encode_mimeheader($name, 'UTF-8', 'B', "\r\n");
}

/** E-Mail-Adresse für Reply-To: Umlaut-Domains umwandeln; leer, wenn das nicht geht */
function headerAddress(string $mail): string {
    if ($mail === '') return '';
    [$user, $domain] = explode('@', $mail, 2);
    if (preg_match('/[^\x21-\x7E]/', $domain)) {
        $ascii  = function_exists('idn_to_ascii') ? idn_to_ascii($domain, IDNA_DEFAULT, INTL_IDNA_VARIANT_UTS46) : false;
        $domain = is_string($ascii) ? $ascii : '';
    }
    return $domain === '' || preg_match('/[^\x21-\x7E]/', $user) ? '' : $user . '@' . $domain;
}

/** Beschriftung auf feste Breite bringen, damit die Angaben untereinander stehen */
function label(string $s): string {
    return $s . ':' . str_repeat(' ', max(1, 14 - mb_strlen($s)));
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST', true, 405);
    exit('Nur POST.');
}

// Zählerdateien der Vorversion entfernen (enthielten IP-Adressen als Hash)
foreach (glob(sys_get_temp_dir() . '/bsr-kontakt/*') ?: [] as $old) @unlink($old);
@rmdir(sys_get_temp_dir() . '/bsr-kontakt');

// Nur Anfragen von der eigenen Seite annehmen, Größe begrenzen
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$hosts  = [...SITE_HOSTS, strtolower((string)preg_replace('/:\d+$/', '', $_SERVER['HTTP_HOST'] ?? ''))];
if ($origin !== '' && !in_array(strtolower((string)parse_url($origin, PHP_URL_HOST)), $hosts, true)) respond(false, 'origin');
if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 40000) respond(false, 'format');

$raw = $_POST;
if (str_contains($_SERVER['CONTENT_TYPE'] ?? '', 'application/json')) {
    $raw = json_decode((string)file_get_contents('php://input'), true);
    if (!is_array($raw)) respond(false, 'format');
}

// Angaben säubern: Steuerzeichen raus, in einzeiligen Feldern auch Zeilenumbrüche
$clean = function (string $key, bool $multi = false) use ($raw): string {
    $v = $raw[$key] ?? '';
    if (!is_string($v)) return '';
    return trim(preg_replace($multi ? '/[\x00-\x09\x0B\x0C\x0E-\x1F\x7F]/u' : '/[\x00-\x1F\x7F]/u', ' ', $v) ?? '');
};
$d = [];
foreach (['service', 'name', 'email', 'phone', 'company', 'location', 'staff', 'reach'] as $k) $d[$k] = $clean($k);
$d['message'] = $clean('message', true);

// Prüfen
$len = fn(string $s): int => mb_strlen($s);
$e = [];
if ($d['service'] !== '' && !isset(TOPICS[$d['service']])) $e['service'] = 'Bitte wählen Sie ein Thema aus.';
elseif (in_array($d['service'], ['', 'sonstiges'], true) && $len($d['message']) < 5) $e['message'] = 'Bitte wählen Sie ein Thema oder schreiben Sie kurz, worum es geht.';
if ($len($d['message']) > 4000) $e['message'] = 'Die Nachricht ist zu lang (höchstens 4000 Zeichen).';
if ($len($d['name']) < 2) $e['name'] = 'Bitte geben Sie Ihren Namen an.';
elseif ($len($d['name']) > 100) $e['name'] = 'Der Name ist zu lang (höchstens 100 Zeichen).';
if ($d['email'] === '' && $d['phone'] === '') $e['email'] = 'Bitte geben Sie eine E-Mail-Adresse oder eine Telefonnummer an.';
if ($d['email'] !== '' && (!preg_match('/^[^\s@,;:<>"()\[\]\\\\]+@[^\s@,;:<>"()\[\]\\\\]+\.[^\s@.,;:<>"()\[\]\\\\]{2,}$/u', $d['email']) || $len($d['email']) > 200)) $e['email'] = 'Diese E-Mail-Adresse ist nicht vollständig. Beispiel: name@firma.de';
if ($d['phone'] !== '' && (!preg_match('/^[0-9+()\/\-.\s]{6,40}$/', $d['phone']) || strlen((string)preg_replace('/\D/', '', $d['phone'])) < 6)) $e['phone'] = 'Bitte prüfen Sie die Telefonnummer. Beispiel: 06206 123456';
if ($len($d['company']) > 150) $e['company'] = 'Der Firmenname ist zu lang (höchstens 150 Zeichen).';
if ($len($d['location']) > 150) $e['location'] = 'Die Ortsangabe ist zu lang (höchstens 150 Zeichen).';
if ($d['staff'] !== '' && !preg_match('/^[0-9]{1,6}$/', $d['staff'])) $e['staff'] = 'Bitte nur eine Zahl eintragen, zum Beispiel 25.';
if ($len($d['reach']) > 100) $e['reach'] = 'Bitte kürzer fassen (höchstens 100 Zeichen).';
if ($e) respond(false, 'invalid', $e);

// Spamschutz: unsichtbares Feld ausgefüllt oder schneller abgeschickt, als ein Mensch tippt.
// Die Dauer misst der Browser selbst; eine falsch gehende Uhr spielt deshalb keine Rolle.
if ($clean('bitte_leer_lassen') !== '') respond(false, 'spam');
$ms = $clean('_ms');
if (ctype_digit($ms) && (int)$ms < MIN_FILL_MS) respond(false, 'schnell');
if (hourlyLimitReached()) respond(false, 'rate');

// E-Mail zusammenbauen
$topic = $d['service'] !== '' ? TOPICS[$d['service']] : 'Allgemeine Anfrage';
$who   = $d['company'] !== '' ? $d['company'] : $d['name'];
$subject = 'Anfrage: ' . $topic . ' – ' . $who . ($d['location'] !== '' ? ', ' . $d['location'] : '');

$reply = headerAddress($d['email']);
$line  = fn(string $name, string $value): string => $value === '' ? '' : label($name) . $value . "\n";

$body = "Neue Anfrage über brandschutz-ried.de\n\n"
    . $line('Thema', $topic)
    . $line('Name', $d['name'])
    . $line('Telefon', $d['phone'])
    . $line('E-Mail', $d['email'])
    . $line('Erreichbar', $d['reach'])
    . "\n"
    . $line('Unternehmen', $d['company'])
    . $line('Ort', $d['location'])
    . $line('Beschäftigte', $d['staff'])
    . "\nNachricht:\n" . ($d['message'] !== '' ? $d['message'] : '(keine, nur Thema ausgewählt)') . "\n\n"
    . "--\nDem Kunden zugesagt: Antwort " . REPLY_WITHIN . ".\n"
    . ($reply !== '' ? "„Antworten“ schreibt direkt an den Kunden.\n" : ($d['email'] !== '' ? "Bitte die E-Mail-Adresse von oben kopieren.\n" : "Keine E-Mail-Adresse angegeben, bitte anrufen.\n"))
    . 'Gesendet am ' . (new DateTime('now', new DateTimeZone('Europe/Berlin')))->format('d.m.Y \u\m H:i') . " Uhr\n";

// Quoted-printable hält jede Zeile kurz; lange Absätze kommen sonst beschädigt an (Grenze: 998 Zeichen je Zeile)
$encoded = str_replace("\r\n", "\n", quoted_printable_encode(str_replace(["\r\n", "\r", "\n"], ["\n", "\n", "\r\n"], $body)));
$headers = array_filter([
    'From: "Website Brandschutz Ried" <' . FROM . '>',
    $reply !== '' ? 'Reply-To: ' . headerName($d['name']) . ' <' . $reply . '>' : '',
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: quoted-printable',
]);
$ok = mail(TO, mb_encode_mimeheader($subject, 'UTF-8', 'B', "\r\n"), $encoded, implode("\r\n", $headers), '-f' . FROM);
respond($ok, $ok ? '' : 'failed');
