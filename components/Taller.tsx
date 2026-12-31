/** Piezas comunes del taller: remaches, portadas de cuero y títulos. */

export function Remache({ className = "", children }: { className?: string; children?: React.ReactNode }) {
  return (
    <span className={`relative inline-grid h-8 w-8 flex-none place-items-center rounded-full border border-linea-fuerte text-sm font-bold text-cuero-texto ${className}`} aria-hidden="true">
      {children ?? <span className="h-2 w-2 rounded-full bg-cuero" />}
    </span>
  );
}

export function Portada({ titulo, children, arte, angosta }: { titulo: React.ReactNode; children?: React.ReactNode; arte?: React.ReactNode; angosta?: boolean }) {
  return (
    <header className={`banda no-imprimir ${angosta ? "banda-angosta" : ""}`}>
      <div className="contenedor flex items-center justify-between gap-4 sm:gap-6">
        <div className="min-w-0 flex-1">
          <h1>{titulo}</h1>
          {children && <div className="mt-2 text-suave">{children}</div>}
        </div>
        {arte && <div className="w-28 flex-none rounded-xl bg-papel p-2 md:w-36">{arte}</div>}
      </div>
    </header>
  );
}

/** Un dibujo de línea de 24×24 con el color del texto. */
export function Icono({ d, className = "h-5 w-5" }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  );
}

/** Lo que se ve cuando todavía no hay nada cargado: para qué sirve y cómo empezar. */
export function Vacio({ icono, titulo, pasos, children }: { icono: string; titulo: string; pasos: string[]; children: React.ReactNode }) {
  return (
    <div className="panel flex flex-col items-center justify-center gap-5 py-8! text-center lg:min-h-[22rem]">
      <span className="tapete grid h-16 w-16 place-items-center text-cuero-texto">
        <Icono d={icono} className="h-8 w-8" />
      </span>
      <h2>{titulo}</h2>
      <ol className="grid w-full max-w-3xl gap-3 text-left sm:grid-cols-3">
        {pasos.map((x, i) => (
          <li key={x} className="flex max-w-none items-center gap-3 rounded-xl border border-linea px-3 py-2">
            <Remache>{i + 1}</Remache>
            <span className="text-sm">{x}</span>
          </li>
        ))}
      </ol>
      {children}
    </div>
  );
}

/** La marca: una chapita de cuero con su ojal y su costura, del color del curso. */
export function Marca({ arriba, abajo }: { arriba?: string; abajo: string }) {
  return (
    <span className="flex items-center gap-3">
      <span aria-hidden="true" className="grid h-11 w-11 flex-none place-items-center rounded-xl bg-cuero text-sobre-cuero">
        <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7 3h10a1 1 0 0 1 1 1v11a6 6 0 0 1-12 0V4a1 1 0 0 1 1-1z" strokeWidth="1.8" />
          <circle cx="12" cy="7" r="1.4" strokeWidth="1.6" />
          <path d="M9 11v4a3 3 0 0 0 6 0v-4" strokeWidth="1.4" strokeDasharray="1.6 2.2" />
        </svg>
      </span>
      <span className="flex flex-col leading-tight">
        {arriba && <span className="text-sm text-suave">{arriba}</span>}
        <span className="font-serif text-xl font-bold text-tinta first-letter:uppercase">{abajo}</span>
      </span>
    </span>
  );
}
