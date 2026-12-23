/**
 * Hält Nummern wie „205-003“ und „Rhein-Neckar“ in einer Zeile zusammen.
 * Der Text selbst bleibt unverändert, Suche und Kopieren funktionieren wie gewohnt.
 */
const keep = /(\d{3}-\d{3}|Rhein-Neckar(?:-Raum)?|§{1,2} \d+[a-z]?)/;

export function Nb({ children }: { children: string }) {
  return children.split(keep).map((part, i) =>
    i % 2 ? (
      <span key={i} className="nb">
        {part}
      </span>
    ) : (
      part
    ),
  );
}
