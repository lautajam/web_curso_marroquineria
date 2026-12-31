/* Piezas planas, con luz desde arriba a la izquierda: tres tonos de cuero, canto, sombra y puntadas blancas. */
const CLARO = "#d29460";
const MEDIO = "#ac6531";
const OSCURO = "#6f3a18";
const METAL_CLARO = "#e4dfd6";
const METAL = "#b7b0a5";
const METAL_OSCURO = "#766f65";

const hilo = { fill: "none", stroke: "#fff8ee", strokeWidth: 2.2, strokeDasharray: "7 4.5", strokeLinecap: "round" as const };
const surco = { fill: "none", stroke: OSCURO, strokeWidth: 5, opacity: 0.35, strokeLinecap: "round" as const };

function Costura({ d }: { d: string }) {
  return (
    <>
      <path d={d} {...surco} />
      <path d={d} {...hilo} />
    </>
  );
}

function Lienzo({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 220 170" role="img" aria-label={`Dibujo: ${titulo}`} className="h-auto w-full">
      <ellipse cx="116" cy="154" rx="82" ry="9" fill="#000" opacity="0.13" />
      {children}
    </svg>
  );
}

function Llavero() {
  return (
    <Lienzo titulo="llavero">
      <circle cx="110" cy="38" r="25" fill="none" stroke={METAL_OSCURO} strokeWidth="9" />
      <circle cx="108" cy="36" r="25" fill="none" stroke={METAL} strokeWidth="6" />
      <path d="M88 30a22 22 0 0 1 18-16" fill="none" stroke={METAL_CLARO} strokeWidth="3" strokeLinecap="round" />
      <g transform="rotate(8 110 100)">
        <path d="M93 52h40v78q0 24-20 24t-20-24z" fill={OSCURO} />
        <path d="M88 48h40v78q0 24-20 24t-20-24z" fill={MEDIO} />
        <path d="M88 48h40v30H88z" fill={CLARO} />
        <path d="M88 78h40" stroke={OSCURO} strokeWidth="3" />
        <Costura d="M96 86v40q0 16 12 16t12-16V86z" />
        <circle cx="108" cy="64" r="7" fill={METAL} />
        <circle cx="106" cy="62" r="3" fill={METAL_CLARO} />
      </g>
    </Lienzo>
  );
}

function Tarjetero() {
  return (
    <Lienzo titulo="tarjetero">
      <g transform="rotate(-5 110 90)">
        <rect x="50" y="34" width="132" height="118" rx="14" fill={OSCURO} />
        <rect x="43" y="28" width="132" height="118" rx="14" fill={MEDIO} />
        <g transform="rotate(7 110 40)">
          <rect x="68" y="6" width="84" height="50" rx="7" fill="#2f6d8c" />
          <rect x="78" y="14" width="18" height="13" rx="3" fill="#e2c46a" />
        </g>
        <path d="M43 46q66 14 132 0v24H43z" fill={CLARO} />
        <path d="M43 70q66 14 132 0v28H43z" fill={MEDIO} />
        <path d="M43 98q66 14 132 0v34a14 14 0 0 1-14 14H57a14 14 0 0 1-14-14z" fill={CLARO} />
        <path d="M43 46q66 14 132 0M43 70q66 14 132 0M43 98q66 14 132 0" fill="none" stroke={OSCURO} strokeWidth="3.5" />
        <Costura d="M51 50v80q0 8 8 8h100q8 0 8-8V50" />
      </g>
    </Lienzo>
  );
}

function Estuche() {
  return (
    <Lienzo titulo="estuche para mazo">
      <g transform="rotate(-14 62 100)">
        <rect x="24" y="68" width="46" height="70" rx="6" fill="#fff8ee" stroke={METAL} strokeWidth="2" />
        <path d="M47 89l10 14-10 14-10-14z" fill="#a8332b" />
      </g>
      <path d="M150 36l32 15v100l-32-10z" fill={OSCURO} />
      <rect x="72" y="36" width="78" height="112" rx="8" fill={MEDIO} />
      <path d="M72 38l30-18h80l-32 18z" fill={CLARO} />
      <path d="M72 36h78v42q0 18-20 18H92q-20 0-20-18z" fill={CLARO} />
      <path d="M72 78q0 18 20 18h38q20 0 20-18" fill="none" stroke={OSCURO} strokeWidth="3.5" />
      <Costura d="M80 44v34q0 10 12 10h38q12 0 12-10V44" />
      <circle cx="111" cy="80" r="9" fill={METAL_OSCURO} />
      <circle cx="110" cy="79" r="7" fill={METAL} />
      <circle cx="108" cy="77" r="2.5" fill={METAL_CLARO} />
      <Costura d="M80 104v36h62v-36" />
    </Lienzo>
  );
}

function Funda() {
  return (
    <Lienzo titulo="funda de libreta">
      <g transform="rotate(5 110 85)">
        <rect x="64" y="22" width="112" height="134" rx="10" fill={OSCURO} />
        <rect x="70" y="20" width="100" height="130" rx="4" fill="#f4eee3" />
        <path d="M168 30v112M164 26v120" stroke={METAL} strokeWidth="1.5" />
        <rect x="54" y="14" width="110" height="134" rx="10" fill={MEDIO} />
        <path d="M54 24a10 10 0 0 1 10-10h16v134H64a10 10 0 0 1-10-10z" fill={CLARO} />
        <path d="M80 14v134" stroke={OSCURO} strokeWidth="3.5" />
        <rect x="134" y="14" width="13" height="134" fill={OSCURO} />
        <rect x="134" y="14" width="4" height="134" fill="#8c4c22" />
        <Costura d="M88 22h38M155 22v118H88" />
        <Costura d="M63 24v114" />
        <rect x="92" y="62" width="32" height="24" rx="4" fill={CLARO} />
        <Costura d="M96 66h24v16H96z" />
      </g>
    </Lienzo>
  );
}

function Billetera() {
  return (
    <Lienzo titulo="billetera">
      <rect x="34" y="54" width="166" height="96" rx="13" fill={OSCURO} />
      <g transform="rotate(-6 110 56)">
        <rect x="48" y="30" width="124" height="50" rx="4" fill="#94b08a" />
        <circle cx="110" cy="48" r="11" fill="none" stroke="#5f7f57" strokeWidth="3" />
      </g>
      <rect x="28" y="48" width="166" height="96" rx="13" fill={MEDIO} />
      <path d="M28 61a13 13 0 0 1 13-13h70v96H41a13 13 0 0 1-13-13z" fill={CLARO} />
      <path d="M111 48v96" stroke={OSCURO} strokeWidth="5" />
      <path d="M36 92h68M36 110h68" stroke={OSCURO} strokeWidth="3" />
      <rect x="46" y="78" width="48" height="14" rx="3" fill="#2f6d8c" />
      <Costura d="M36 62v68q0 6 6 6h138q6 0 6-6V62" />
    </Lienzo>
  );
}

function Cinturon() {
  return (
    <Lienzo titulo="cinturón">
      <path d="M40 72h152l22 20-22 20H40z" fill={OSCURO} />
      <path d="M36 66h152l22 20-22 20H36z" fill={MEDIO} />
      <path d="M36 66h152l10 9H36z" fill={CLARO} />
      <Costura d="M74 74h112l13 12-13 12H74" />
      {[124, 141, 158, 175, 192].map((x) => (
        <g key={x}>
          <circle cx={x} cy="86" r="4" fill={OSCURO} />
          <circle cx={x + 0.8} cy="86.8" r="2.4" fill="#000" opacity="0.4" />
        </g>
      ))}
      <rect x="12" y="52" width="54" height="68" rx="13" fill="none" stroke={METAL_OSCURO} strokeWidth="11" />
      <rect x="11" y="51" width="54" height="68" rx="13" fill="none" stroke={METAL} strokeWidth="7" />
      <path d="M38 86h44" stroke={METAL_OSCURO} strokeWidth="7" strokeLinecap="round" />
      <path d="M38 84h42" stroke={METAL_CLARO} strokeWidth="3" strokeLinecap="round" />
      <rect x="78" y="61" width="17" height="50" rx="5" fill={OSCURO} />
      <rect x="76" y="59" width="15" height="50" rx="5" fill={CLARO} />
      <Costura d="M83.5 67v34" />
    </Lienzo>
  );
}

function Propia() {
  return (
    <Lienzo titulo="tu pieza, todavía como plano">
      <g transform="rotate(-4 110 85)">
        <rect x="30" y="20" width="150" height="124" rx="6" fill="#f4eee3" stroke={METAL} strokeWidth="2" />
        <path d="M30 51h150M30 82h150M30 113h150M67 20v124M105 20v124M143 20v124" stroke="#2f6d8c" strokeOpacity="0.2" />
        <path d="M58 58l47-24 47 24v68H58z" fill={CLARO} />
        <path d="M58 58h94L105 86z" fill={MEDIO} />
        <Costura d="M66 72v46h78V72" />
        <circle cx="105" cy="78" r="6" fill={METAL} />
        <path d="M52 136h106M52 131v10M158 131v10" stroke={OSCURO} strokeWidth="1.5" />
      </g>
      <path d="M176 142l20-92 13 3-20 92-12 12z" fill={METAL_OSCURO} />
      <path d="M180 141l19-88 5 1-19 88z" fill={METAL} />
      <path d="M176 142l13 3-12 12z" fill="#3a2a20" />
    </Lienzo>
  );
}

const agujerito = (x: number, y: number) => <circle key={`${x}-${y}`} cx={x} cy={y} r="3" fill={OSCURO} />;
const tacha = (x: number, y: number) => (
  <g key={`${x}-${y}`}>
    <circle cx={x + 1} cy={y + 1.5} r="6" fill={METAL_OSCURO} />
    <circle cx={x} cy={y} r="5.5" fill={METAL} />
    <circle cx={x - 1.5} cy={y - 1.5} r="2" fill={METAL_CLARO} />
  </g>
);

function CinturonTachas() {
  return (
    <Lienzo titulo="cinturón con tachas">
      <path d="M40 72h152l22 20-22 20H40z" fill={OSCURO} />
      <path d="M36 66h152l22 20-22 20H36z" fill={MEDIO} />
      <Costura d="M74 72h112l15 14-15 14H74" />
      {[92, 112, 132, 152, 172].map((x) => tacha(x, 86))}
      <rect x="12" y="52" width="54" height="68" rx="13" fill="none" stroke={METAL_OSCURO} strokeWidth="11" />
      <rect x="11" y="51" width="54" height="68" rx="13" fill="none" stroke={METAL} strokeWidth="7" />
      <path d="M38 86h44" stroke={METAL_CLARO} strokeWidth="5" strokeLinecap="round" />
    </Lienzo>
  );
}

function TarjeteroTenido() {
  return (
    <Lienzo titulo="tarjetero teñido">
      <g transform="rotate(-6 100 90)">
        <rect x="42" y="30" width="112" height="120" rx="12" fill={OSCURO} />
        <rect x="36" y="24" width="112" height="120" rx="12" fill="#8c3a32" />
        <path d="M36 60q56 14 112 0v72a12 12 0 0 1-12 12H48a12 12 0 0 1-12-12z" fill="#a4483d" />
        <path d="M36 60q56 14 112 0M36 96q56 14 112 0" fill="none" stroke={OSCURO} strokeWidth="3.5" />
        <Costura d="M44 32v98q0 7 7 7h82q7 0 7-7V32" />
      </g>
      <g transform="rotate(12 182 100)">
        <rect x="164" y="84" width="36" height="62" rx="8" fill={METAL_CLARO} stroke={METAL_OSCURO} strokeWidth="2" />
        <rect x="170" y="70" width="24" height="16" rx="4" fill={METAL_OSCURO} />
        <rect x="164" y="104" width="36" height="24" fill="#8c3a32" />
      </g>
    </Lienzo>
  );
}

function TapaGrabada() {
  return (
    <Lienzo titulo="tapa grabada para cuadernillos">
      <rect x="62" y="20" width="112" height="132" rx="10" fill={OSCURO} />
      <rect x="54" y="14" width="112" height="132" rx="10" fill={MEDIO} />
      <path d="M78 14v132" stroke={OSCURO} strokeWidth="3.5" />
      <Costura d="M86 22h72v116H86z" />
      <g fill="none" stroke={OSCURO} strokeWidth="3" strokeLinecap="round">
        <circle cx="122" cy="72" r="24" />
        <path d="M122 48v48M98 72h48M105 55l34 34M139 55l-34 34M102 116h40" />
      </g>
      <circle cx="122" cy="72" r="7" fill={CLARO} />
    </Lienzo>
  );
}

function BilleteraForrada() {
  return (
    <Lienzo titulo="billetera forrada">
      <rect x="60" y="24" width="108" height="132" rx="12" fill={OSCURO} />
      <rect x="52" y="18" width="108" height="132" rx="12" fill={MEDIO} />
      <path d="M52 30a12 12 0 0 1 12-12h84a12 12 0 0 1 12 12v34H52z" fill="#7a2f33" />
      <path d="M52 64h108M52 92h108M52 118h108" stroke={OSCURO} strokeWidth="3.5" />
      <rect x="70" y="78" width="72" height="14" rx="3" fill="#2f6d8c" />
      <rect x="78" y="106" width="56" height="12" rx="3" fill="#e2c46a" />
      <Costura d="M60 26v112q0 5 5 5h82q5 0 5-5V26z" />
    </Lienzo>
  );
}

function EstucheCierre() {
  return (
    <Lienzo titulo="estuche con cierre">
      <path d="M34 62h160l-6 76q-1 12-14 12H54q-13 0-14-12z" fill={OSCURO} />
      <path d="M28 56h160l-6 76q-1 12-14 12H48q-13 0-14-12z" fill={MEDIO} />
      <rect x="26" y="44" width="164" height="22" rx="9" fill={CLARO} />
      <path d="M36 55h142" stroke={METAL_OSCURO} strokeWidth="9" strokeDasharray="3 3" />
      <rect x="160" y="50" width="16" height="10" rx="3" fill={METAL} />
      <path d="M170 56q20 8 12 34" fill="none" stroke={OSCURO} strokeWidth="8" strokeLinecap="round" />
      <Costura d="M37 74l5 56q1 6 8 6h116q7 0 8-6l5-56z" />
    </Lienzo>
  );
}

function BolsoFuelle() {
  return (
    <Lienzo titulo="bolso con fuelle">
      <path d="M62 60q0-48 48-48t48 48" fill="none" stroke={OSCURO} strokeWidth="11" />
      <path d="M180 56l22 14v66l-22 14z" fill={OSCURO} />
      <rect x="38" y="52" width="144" height="98" rx="16" fill={MEDIO} />
      <path d="M38 68q0-16 16-16h112q16 0 16 16v24q-72 34-144 0z" fill={CLARO} />
      <Costura d="M46 66v24q64 28 128 0V66" />
      <Costura d="M46 108v28q0 6 8 6h112q8 0 8-6v-28" />
      <rect x="100" y="96" width="20" height="28" rx="5" fill={METAL_OSCURO} />
      <circle cx="110" cy="114" r="5" fill={METAL_CLARO} />
    </Lienzo>
  );
}

function BilleteraMagica() {
  return (
    <Lienzo titulo="billetera mágica">
      <g transform="rotate(-8 80 90)">
        <rect x="30" y="34" width="76" height="112" rx="9" fill={OSCURO} />
        <rect x="24" y="28" width="76" height="112" rx="9" fill={MEDIO} />
        <path d="M24 56l76-4M24 108l76 4" stroke="#fff8ee" strokeWidth="7" />
      </g>
      <g transform="rotate(8 156 90)">
        <rect x="124" y="34" width="76" height="112" rx="9" fill={OSCURO} />
        <rect x="118" y="28" width="76" height="112" rx="9" fill={CLARO} />
        <path d="M118 56l76 4M118 108l76-4M118 108l76-52" stroke="#fff8ee" strokeWidth="7" />
      </g>
    </Lienzo>
  );
}

function PanelCincelado() {
  return (
    <Lienzo titulo="panel cincelado">
      <rect x="40" y="22" width="146" height="128" rx="10" fill={OSCURO} />
      <rect x="34" y="16" width="146" height="128" rx="10" fill={CLARO} />
      <rect x="46" y="28" width="122" height="104" rx="6" fill={MEDIO} />
      <g fill={CLARO} stroke={OSCURO} strokeWidth="2.5">
        {[0, 72, 144, 216, 288].map((a) => (
          <ellipse key={a} cx="107" cy="58" rx="12" ry="20" transform={`rotate(${a} 107 80)`} />
        ))}
        <circle cx="107" cy="80" r="10" />
        <path d="M56 122q10-30 34-30-2 26-34 30zM158 122q-10-30-34-30 2 26 34 30z" />
      </g>
    </Lienzo>
  );
}

function LlaveroTrenzado() {
  return (
    <Lienzo titulo="llavero trenzado">
      <circle cx="110" cy="30" r="20" fill="none" stroke={METAL_OSCURO} strokeWidth="8" />
      <circle cx="108" cy="28" r="20" fill="none" stroke={METAL} strokeWidth="5" />
      {[50, 68, 86, 104].map((y) => (
        <g key={y} strokeWidth="14" strokeLinecap="round" fill="none">
          <path d={`M96 ${y}q22 2 26 20`} stroke={CLARO} />
          <path d={`M124 ${y}q-22 2-26 20`} stroke={MEDIO} />
        </g>
      ))}
      <rect x="92" y="122" width="36" height="14" rx="5" fill={OSCURO} />
      <path d="M100 136l-6 18M110 136v20M120 136l6 18" stroke={MEDIO} strokeWidth="6" strokeLinecap="round" />
    </Lienzo>
  );
}

function Maletin() {
  return (
    <Lienzo titulo="maletín para materiales">
      <path d="M86 40v-8q0-12 12-12h24q12 0 12 12v8" fill="none" stroke={OSCURO} strokeWidth="11" />
      <rect x="32" y="46" width="168" height="106" rx="10" fill={OSCURO} />
      <rect x="24" y="38" width="168" height="106" rx="10" fill={MEDIO} />
      <path d="M24 48a10 10 0 0 1 10-10h148a10 10 0 0 1 10 10v36H24z" fill={CLARO} />
      <Costura d="M32 46h152v30H32z" />
      <Costura d="M32 94v36q0 6 8 6h136q8 0 8-6V94" />
      {[62, 142].map((x) => (
        <g key={x}>
          <rect x={x} y="66" width="14" height="44" rx="4" fill={OSCURO} />
          <rect x={x - 3} y="92" width="20" height="16" rx="4" fill="none" stroke={METAL} strokeWidth="4" />
        </g>
      ))}
    </Lienzo>
  );
}

function BolsoGrande() {
  return (
    <Lienzo titulo="bolso grande">
      <path d="M46 62Q70 4 110 12t64 50" fill="none" stroke={OSCURO} strokeWidth="9" />
      <rect x="36" y="56" width="156" height="96" rx="20" fill={OSCURO} />
      <rect x="28" y="50" width="156" height="96" rx="20" fill={MEDIO} />
      <path d="M28 70q0-20 20-20h116q20 0 20 20v30q0 14-20 14H48q-20 0-20-14z" fill={CLARO} />
      <Costura d="M36 66v34q0 6 12 6h116q12 0 12-6V66" />
      <Costura d="M36 122q0 16 18 16h104q18 0 18-16" />
      {[62, 150].map((x) => (
        <g key={x}>
          <rect x={x - 7} y="96" width="14" height="32" rx="4" fill={OSCURO} />
          <circle cx={x} cy="120" r="4" fill={METAL} />
        </g>
      ))}
    </Lienzo>
  );
}

function Mochila() {
  return (
    <Lienzo titulo="mochila">
      <path d="M62 56q-30 20-12 90M160 56q30 20 12 90" fill="none" stroke={OSCURO} strokeWidth="11" />
      <rect x="62" y="34" width="108" height="120" rx="24" fill={OSCURO} />
      <rect x="54" y="28" width="108" height="120" rx="24" fill={MEDIO} />
      <rect x="62" y="16" width="92" height="30" rx="14" fill={CLARO} />
      <path d="M68 24h80M68 36h80" stroke={OSCURO} strokeWidth="3" />
      <rect x="72" y="86" width="72" height="50" rx="12" fill={CLARO} />
      <Costura d="M80 94h56v34H80z" />
      <rect x="100" y="42" width="16" height="40" rx="4" fill={OSCURO} />
      <rect x="96" y="66" width="24" height="16" rx="4" fill="none" stroke={METAL} strokeWidth="4" />
    </Lienzo>
  );
}

function Serie() {
  return (
    <Lienzo titulo="serie de cinco piezas iguales">
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} transform={`translate(${16 + i * 38} ${46 + (i % 2) * 14}) rotate(${(i - 2) * 3} 18 40)`}>
          <rect x="5" y="5" width="34" height="80" rx="8" fill={OSCURO} />
          <rect width="34" height="80" rx="8" fill={i % 2 ? CLARO : MEDIO} />
          <Costura d="M6 28v46h22V28z" />
          {agujerito(17, 14)}
        </g>
      ))}
    </Lienzo>
  );
}

const DIBUJOS: Record<string, () => React.ReactElement> = {
  "cuero1.P1": Llavero,
  "cuero1.P2": Tarjetero,
  "cuero1.P3": Estuche,
  "cuero1.P4": Funda,
  "cuero1.P5": Billetera,
  "cuero1.P6": Cinturon,
  "cuero1.P7": Propia,
  "cuero2.P1": CinturonTachas,
  "cuero2.P2": TarjeteroTenido,
  "cuero2.P3": TapaGrabada,
  "cuero2.P4": BilleteraForrada,
  "cuero2.P5": EstucheCierre,
  "cuero2.P6": BolsoFuelle,
  "cuero2.P7": BilleteraMagica,
  "cuero3.P1": PanelCincelado,
  "cuero3.P2": LlaveroTrenzado,
  "cuero3.P3": Maletin,
  "cuero3.P4": BolsoGrande,
  "cuero3.P5": Mochila,
  "cuero3.P6": Serie,
};

export function Ilustracion({ curso, id }: { curso: string; id: string }) {
  const Dibujo = DIBUJOS[`${curso}.${id}`] ?? Propia;
  return <Dibujo />;
}
