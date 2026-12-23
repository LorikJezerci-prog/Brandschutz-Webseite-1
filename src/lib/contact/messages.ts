import { site, text } from "@/config/site";

const direct = `Bitte rufen Sie an (${text(site.contact.phone)}) oder schreiben Sie an ${text(site.contact.email)}.`;

/** Meldungen, wenn eine Anfrage nicht angekommen ist. Gleiche Texte in public/kontakt.php. */
export const contactMessages: Record<string, string> = {
  invalid: "Bitte prüfen Sie die markierten Felder.",
  schnell: "Das ging sehr schnell. Bitte senden Sie die Anfrage noch einmal ab.",
  spam: `Der Spamschutz hat Ihre Anfrage aufgehalten. ${direct}`,
  rate: `Im Moment gehen ungewöhnlich viele Anfragen ein. ${direct}`,
  origin: "Die Anfrage konnte nicht zugeordnet werden. Bitte laden Sie die Seite neu.",
  format: `Die Anfrage konnte nicht gelesen werden. ${direct}`,
  failed: `Ihre Anfrage konnte gerade nicht zugestellt werden. ${direct}`,
  offline: "Es gibt keine Verbindung zum Server. Bitte prüfen Sie Ihre Internetverbindung und versuchen Sie es noch einmal.",
};
