import type { ReactNode } from "react";
import type { Motif } from "@/config/services";

/**
 * Schlichte Zeichnungen im Stil der Marke. Sie zeigen Situationen, keine echten
 * Objekte oder Kunden (Hinweis steht im Impressum). Für Vorlesehilfen sind sie
 * ausgeblendet, weil sie nur schmücken. Sobald eigene Fotos vorliegen, können sie
 * hier ersetzt werden.
 */

const G = {
  bg: "#e7f3ed",
  bg2: "#d4eadf",
  brand: "#0a6b44",
  dark: "#06402a",
  mid: "#3f9c70",
  soft: "#a9d6bf",
  white: "#ffffff",
  red: "#c8352c",
  grey: "#c9d6cf",
};

/** Boden: läuft über den Bildrand hinaus, damit die Zeichnung auch in breiten Rahmen passt */
function Ground({ y }: { y: number }) {
  return <rect x="-600" y={y} width="1680" height={620 - y} fill={G.bg2} />;
}

/** Rettungszeichen „Notausgang“ in vereinfachter Form */
function ExitSign({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect width="64" height="34" rx="3" fill={G.brand} />
      <rect x="5" y="5" width="18" height="24" fill="none" stroke={G.white} strokeWidth="2.5" />
      <circle cx="35" cy="9" r="3.2" fill={G.white} />
      <path d="M33 13 L29 21 L33 22 L31 30 M33 13 L38 20 L43 19 M31 21 L25 24" stroke={G.white} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M46 17 H58 M53 12 L58 17 L53 22" stroke={G.white} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </g>
  );
}

/** Rettungszeichen „Sammelstelle“ in vereinfachter Form: vier Pfeile zeigen auf eine Gruppe */
function AssemblySign({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect width="72" height="72" rx="5" fill={G.brand} />
      {[0, 90, 180, 270].map((r) => (
        <path key={r} transform={`rotate(${r} 36 36)`} d="M8 8 L20 20 M20 10.5 V20 H10.5" stroke={G.white} strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      ))}
      <g fill={G.white}>
        <circle cx="27" cy="29.5" r="3.6" />
        <circle cx="45" cy="29.5" r="3.6" />
        <path d="M21.5 47 V39 C21.5 36 23.5 34.5 27 34.5 C28.6 34.5 29.8 34.9 30.6 35.5 M50.5 47 V39 C50.5 36 48.5 34.5 45 34.5 C43.4 34.5 42.2 34.9 41.4 35.5" stroke={G.white} strokeWidth="3.6" strokeLinecap="round" fill="none" />
        <circle cx="36" cy="27.5" r="4.4" />
        <path d="M29.5 51 V40 C29.5 36 32 34 36 34 C40 34 42.5 36 42.5 40 V51 Z" />
      </g>
    </g>
  );
}

function Extinguisher({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="0" y="14" width="26" height="62" rx="9" fill={G.red} />
      <rect x="7" y="4" width="12" height="12" rx="2" fill={G.dark} />
      <path d="M19 8 C34 8 36 18 36 30" stroke={G.dark} strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <rect x="4" y="34" width="18" height="16" rx="2" fill={G.white} opacity="0.9" />
    </g>
  );
}

function Person({ x, y, s = 1, tone = G.dark }: { x: number; y: number; s?: number; tone?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx="20" cy="12" r="11" fill={tone} />
      <path d="M0 62 C0 36 8 28 20 28 C32 28 40 36 40 62 Z" fill={tone} />
    </g>
  );
}

function Check({ x, y, s = 1, fill = G.brand }: { x: number; y: number; s?: number; fill?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx="12" cy="12" r="12" fill={fill} />
      <path d="M6.5 12.5 L10.5 16.5 L17.5 8.5" stroke={G.white} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
}

function Lines({ x, y, w, n, gap = 14 }: { x: number; y: number; w: number; n: number; gap?: number }) {
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <rect key={i} x={x} y={y + i * gap} width={i % 3 === 2 ? w * 0.6 : w} height="5" rx="2.5" fill={G.grey} />
      ))}
    </g>
  );
}

const scenes: Record<Motif | "hero", ReactNode> = {
  /** Beratung: Unterlagen und Checkliste auf dem Tisch, zwei Gesprächspartner */
  beratung: (
    <g>
      <Ground y={210} />
      <Person x={70} y={128} s={1.5} tone={G.mid} />
      <Person x={350} y={128} s={1.5} />
      <rect x="40" y="206" width="400" height="14" rx="4" fill={G.brand} />
      <g transform="rotate(-4 200 170)">
        <rect x="150" y="120" width="120" height="90" rx="4" fill={G.white} />
        <Check x={162} y={134} s={0.7} />
        <rect x="186" y="138" width="70" height="6" rx="3" fill={G.grey} />
        <Check x={162} y={158} s={0.7} />
        <rect x="186" y="162" width="58" height="6" rx="3" fill={G.grey} />
        <circle cx="170" cy="190" r="8.4" fill="none" stroke={G.grey} strokeWidth="2.5" />
        <rect x="186" y="186" width="64" height="6" rx="3" fill={G.grey} />
      </g>
      <rect x="282" y="168" width="22" height="30" rx="3" fill={G.white} />
      <path d="M304 176 C314 176 314 190 304 190" stroke={G.white} strokeWidth="4" fill="none" />
    </g>
  ),

  /** Externer Brandschutzbeauftragter: Begehung mit Klemmbrett vor dem Gebäude */
  bsb: (
    <g>
      <Ground y={250} />
      <rect x="150" y="70" width="290" height="180" fill={G.white} />
      <rect x="150" y="70" width="290" height="16" fill={G.soft} />
      {[0, 1, 2].map((r) =>
        [0, 1, 2, 3, 4].map((c) => <rect key={`${r}-${c}`} x={170 + c * 52} y={100 + r * 42} width="36" height="26" rx="2" fill={G.bg2} />),
      )}
      <rect x="262" y="200" width="56" height="50" fill={G.brand} />
      <ExitSign x={258} y={168} s={1} />
      <Person x={50} y={150} s={1.6} />
      <g transform="rotate(8 120 205)">
        <rect x="96" y="176" width="56" height="72" rx="4" fill={G.white} stroke={G.dark} strokeWidth="3" />
        <rect x="112" y="170" width="24" height="10" rx="3" fill={G.dark} />
        <Check x={104} y={190} s={0.55} />
        <rect x="122" y="193" width="22" height="5" rx="2.5" fill={G.grey} />
        <Check x={104} y={210} s={0.55} />
        <rect x="122" y="213" width="22" height="5" rx="2.5" fill={G.grey} />
        <rect x="104" y="232" width="40" height="5" rx="2.5" fill={G.grey} />
      </g>
    </g>
  ),

  /** Brandschutzordnung und Pläne: Aushang mit Teil A und Plan an der Wand */
  ordnung: (
    <g>
      <rect x="54" y="40" width="170" height="240" rx="4" fill={G.white} />
      <rect x="54" y="40" width="170" height="34" rx="4" fill={G.red} />
      <rect x="54" y="62" width="170" height="12" fill={G.red} />
      <rect x="70" y="52" width="110" height="9" rx="4" fill={G.white} />
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x="70" y={92 + i * 44} width="26" height="26" rx="3" fill={i === 3 ? G.red : G.brand} />
          <rect x="106" y={96 + i * 44} width="100" height="6" rx="3" fill={G.grey} />
          <rect x="106" y={108 + i * 44} width="70" height="6" rx="3" fill={G.grey} />
        </g>
      ))}
      <rect x="250" y="60" width="190" height="200" rx="4" fill={G.white} />
      <g fill="none" stroke={G.dark} strokeWidth="3">
        <rect x="268" y="80" width="154" height="130" />
        <path d="M268 140 H330 M360 140 H422 M330 80 V140 M376 140 V210" />
      </g>
      <path d="M300 116 V160 H345 V196" stroke={G.brand} strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M335 188 L345 200 L355 188" stroke={G.brand} strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="300" cy="112" r="7" fill={G.white} stroke={G.dark} strokeWidth="3" />
      <rect x="268" y="226" width="60" height="8" rx="4" fill={G.grey} />
      <rect x="390" y="222" width="32" height="18" rx="2" fill={G.brand} />
    </g>
  ),

  /** Unterweisung: Gruppe vor einer Tafel mit Feuerlöscher */
  unterweisung: (
    <g>
      <Ground y={262} />
      <rect x="150" y="38" width="250" height="150" rx="6" fill={G.white} />
      <Extinguisher x={182} y={66} s={1.2} />
      <Lines x={250} y={78} w={120} n={5} gap={20} />
      <Person x={70} y={88} s={1.7} tone={G.brand} />
      <Person x={160} y={214} s={1.1} tone={G.mid} />
      <Person x={230} y={210} s={1.15} />
      <Person x={300} y={214} s={1.1} tone={G.mid} />
      <Person x={370} y={210} s={1.15} />
    </g>
  ),

  /** Brandschutztür mit Obentürschließer und Rettungszeichen */
  tuer: (
    <g>
      <Ground y={270} />
      <rect x="150" y="70" width="180" height="200" fill={G.dark} />
      <rect x="160" y="80" width="78" height="190" fill={G.soft} />
      <rect x="242" y="80" width="78" height="190" fill={G.soft} />
      <rect x="180" y="110" width="38" height="56" fill={G.white} opacity="0.7" />
      <rect x="262" y="110" width="38" height="56" fill={G.white} opacity="0.7" />
      <rect x="170" y="86" width="40" height="8" rx="2" fill={G.dark} />
      <rect x="270" y="86" width="40" height="8" rx="2" fill={G.dark} />
      <rect x="218" y="186" width="16" height="6" rx="3" fill={G.dark} />
      <rect x="246" y="186" width="16" height="6" rx="3" fill={G.dark} />
      <ExitSign x={208} y={26} s={1} />
      <circle cx="380" cy="200" r="16" fill={G.white} />
      <rect x="372" y="192" width="16" height="16" rx="2" fill={G.red} />
      <Extinguisher x={80} y={190} s={0.9} />
    </g>
  ),

  /** Feuerlöscher: Löschübung bzw. Bedarfsberechnung mit Grundriss */
  loescher: (
    <g>
      <Ground y={262} />
      <rect x="250" y="50" width="190" height="150" rx="6" fill={G.white} />
      <g fill="none" stroke={G.dark} strokeWidth="3">
        <rect x="268" y="68" width="154" height="114" />
        <path d="M345 68 V182 M268 125 H345" />
      </g>
      {[[300, 96], [380, 110], [300, 156], [395, 160]].map(([cx, cy]) => (
        <g key={`${cx}-${cy}`}>
          <rect x={cx - 9} y={cy - 9} width="18" height="18" rx="3" fill={G.red} />
          <rect x={cx - 3} y={cy - 5} width="6" height="10" rx="2" fill={G.white} />
        </g>
      ))}
      <Extinguisher x={70} y={150} s={1.4} />
      <Extinguisher x={130} y={170} s={1.15} />
      <Extinguisher x={182} y={184} s={0.95} />
    </g>
  ),

  /** Räumung: Personen folgen dem Fluchtweg zur Sammelstelle */
  raeumung: (
    <g>
      <Ground y={250} />
      <rect x="30" y="80" width="150" height="170" fill={G.white} />
      <rect x="85" y="190" width="40" height="60" fill={G.brand} />
      <ExitSign x={73} y={152} s={0.8} />
      <path d="M130 276 H400" stroke={G.brand} strokeWidth="6" strokeLinecap="round" strokeDasharray="1 16" />
      <Person x={170} y={196} s={0.95} tone={G.mid} />
      <Person x={226} y={190} s={1.05} />
      <Person x={284} y={196} s={0.95} tone={G.mid} />
      <rect x="400" y="180" width="6" height="76" fill={G.dark} />
      <AssemblySign x={363} y={108} s={1.12} />
    </g>
  ),

  /** Heißarbeiten: Werkbank mit Schweißfunken, Erlaubnisschein, Feuerlöscher bereit */
  heiss: (
    <g>
      <Ground y={262} />
      <rect x="60" y="180" width="220" height="16" rx="3" fill={G.dark} />
      <rect x="76" y="196" width="12" height="66" fill={G.dark} />
      <rect x="252" y="196" width="12" height="66" fill={G.dark} />
      <rect x="120" y="160" width="110" height="20" rx="2" fill={G.grey} />
      {[[-40, -30], [-20, -46], [6, -50], [30, -40], [44, -20], [-46, -8]].map(([dx, dy]) => (
        <path key={`${dx}${dy}`} d={`M175 158 l${dx} ${dy}`} stroke="#f2b84b" strokeWidth="4" strokeLinecap="round" />
      ))}
      <circle cx="175" cy="158" r="8" fill="#f2b84b" />
      <Extinguisher x={300} y={186} s={0.95} />
      <g transform="rotate(5 400 150)">
        <rect x="350" y="70" width="96" height="124" rx="4" fill={G.white} />
        <rect x="350" y="70" width="96" height="22" rx="4" fill={G.brand} />
        <rect x="350" y="84" width="96" height="8" fill={G.brand} />
        <Check x={362} y={104} s={0.6} />
        <rect x="382" y="108" width="50" height="6" rx="3" fill={G.grey} />
        <Check x={362} y={128} s={0.6} />
        <rect x="382" y="132" width="44" height="6" rx="3" fill={G.grey} />
        <Check x={362} y={152} s={0.6} />
        <rect x="382" y="156" width="50" height="6" rx="3" fill={G.grey} />
        <path d="M364 182 C376 172 386 186 398 176 S420 180 430 174" stroke={G.dark} strokeWidth="2.5" fill="none" />
      </g>
    </g>
  ),

  /** Baustelle: Rohbau mit Gerüst, Kran, Bauzaun und Feuerlöscher */
  baustelle: (
    <g>
      <Ground y={262} />
      <g stroke={G.dark} strokeWidth="5" strokeLinecap="round" fill="none">
        <path d="M392 262 V44 M300 62 H452 M392 44 L306 62 M392 44 L446 62" />
        <path d="M330 62 V112" strokeWidth="3" />
      </g>
      <rect x="312" y="112" width="36" height="20" rx="2" fill={G.mid} />
      <rect x="438" y="62" width="16" height="20" rx="2" fill={G.dark} />
      {[0, 1, 2].map((r) => (
        <g key={r}>
          <rect x="96" y={88 + r * 58} width="188" height="10" fill={G.grey} />
          {[0, 1, 2, 3].map((c) => (
            <rect key={c} x={100 + c * 58} y={98 + r * 58} width="8" height="48" fill={G.grey} />
          ))}
        </g>
      ))}
      <g stroke={G.mid} strokeWidth="4" fill="none">
        <path d="M72 262 V96 M300 262 V96 M72 146 H300 M72 204 H300" />
        <path d="M72 204 L100 146 M300 204 L272 146" strokeWidth="3" />
      </g>
      <rect x="160" y="110" width="66" height="30" rx="3" fill={G.brand} />
      <Check x={167} y={114} s={0.92} fill={G.mid} />
      <rect x="195" y="122" width="22" height="6" rx="3" fill={G.white} />
      <Extinguisher x={318} y={190} s={0.92} />
      <g>
        <rect x="350" y="230" width="110" height="34" rx="2" fill={G.white} />
        {[0, 1, 2, 3].map((i) => (
          <path key={i} d={`M${356 + i * 28} 264 L${370 + i * 28} 230 H${382 + i * 28} L${368 + i * 28} 264 Z`} fill={G.red} />
        ))}
      </g>
    </g>
  ),

  /** Startseite: helles Gewerbegebäude mit Fluchtweg und Sammelstelle */
  hero: (
    <g>
      <Ground y={252} />
      <rect x="60" y="70" width="300" height="182" fill={G.white} />
      <rect x="60" y="70" width="300" height="18" fill={G.soft} />
      {[0, 1, 2].map((r) =>
        [0, 1, 2, 3, 4].map((c) => <rect key={`${r}-${c}`} x={80 + c * 56} y={104 + r * 44} width="40" height="28" rx="2" fill={G.bg2} />),
      )}
      <rect x="186" y="200" width="50" height="52" fill={G.brand} />
      <ExitSign x={179} y={168} s={1} />
      <rect x="411" y="196" width="6" height="66" fill={G.dark} />
      <AssemblySign x={374} y={126} s={1.1} />
      <path d="M214 280 H396" stroke={G.brand} strokeWidth="7" fill="none" strokeLinecap="round" strokeDasharray="1 16" />
      <path d="M402 272 L411 280 L402 288" stroke={G.brand} strokeWidth="6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
};

export function Illustration({ motif, className }: { motif: Motif | "hero"; className?: string }) {
  return (
    <div className={`illu ${className ?? ""}`} aria-hidden="true">
      <svg viewBox="0 0 480 320" focusable="false">
        <rect x="-600" y="-300" width="1680" height="920" fill={G.bg} />
        {scenes[motif]}
      </svg>
    </div>
  );
}
