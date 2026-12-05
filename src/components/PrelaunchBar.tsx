import { launch, prelaunch } from "@/config/site";

/** Hinweisleiste oben: im Vorstart-Modus der Starttermin, danach die Buchbarkeit. */
export function PrelaunchBar() {
  if (!prelaunch)
    return (
      <p className="prelaunch">
        <strong>Jetzt buchbar:</strong> Freie Termine für Begehungen und Schulungen.
      </p>
    );
  return (
    <p className="prelaunch">
      <strong>Start am {launch.startLabel}.</strong> Terminanfragen für Dezember und 2027 nehme ich schon jetzt entgegen.
    </p>
  );
}
