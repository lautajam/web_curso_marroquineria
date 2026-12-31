"use client";

import { useState } from "react";

/** `marca`: número o ícono a la izquierda; `lista` la pinta como completa. */
export type Lado = { id: string; titulo: string; detalle?: string; marca?: React.ReactNode; lista?: boolean; cuerpo: React.ReactNode };

/** La lista a un costado y, al lado, lo elegido. Alto fijo en la computadora, para que entre en una pantalla. */
type Props = {
  nombre: string;
  lados: Lado[];
  inicial?: string;
  angosto?: boolean;
  /** Un botón bajo la lista, por ejemplo para agregar otro. */
  pie?: React.ReactNode;
  elegido?: string | null;
  alElegir?: (id: string) => void;
};

export function Lados({ nombre, lados, inicial, angosto = false, pie, elegido: deAfuera, alElegir }: Props) {
  const [propio, setPropio] = useState<string | null>(null);
  const pedido = deAfuera ?? propio ?? inicial;
  const actual = lados.some((x) => x.id === pedido) ? pedido : lados[0]?.id;
  const muchos = lados.length > 6;
  const setElegido = (id: string) => {
    setPropio(id);
    alElegir?.(id);
  };
  return (
    <div className={`grid gap-4 print:block ${angosto ? "lg:grid-cols-[11rem_minmax(0,1fr)]" : "lg:grid-cols-[16rem_minmax(0,1fr)]"}`}>
      <nav aria-label={nombre} className="no-imprimir flex min-h-0 flex-col gap-2 lg:h-[27rem]">
        <ul className={`flex min-h-0 flex-1 flex-wrap gap-2 lg:flex-col lg:flex-nowrap lg:overflow-y-auto ${muchos ? "lg:gap-1" : "lg:gap-1.5"}`}>
          {lados.map((x) => (
            <li key={x.id} className={`max-w-none lg:flex ${lados.length > 4 ? "lg:flex-1" : "lg:h-16"}`}>
              <button
                type="button"
                aria-pressed={x.id === actual}
                onClick={() => setElegido(x.id)}
                className={`group flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-xl border border-linea bg-superficie px-3 text-left hover:border-cuero aria-pressed:border-cuero aria-pressed:bg-cuero aria-pressed:text-sobre-cuero lg:min-h-9 ${muchos ? "text-sm leading-[1.15]" : "py-1 leading-tight"}`}
              >
                {x.marca !== undefined && (
                  <span
                    aria-hidden="true"
                    className={`grid flex-none place-items-center rounded-lg font-bold group-aria-pressed:bg-sobre-cuero/15 group-aria-pressed:text-sobre-cuero ${muchos ? "h-7 w-7" : "h-9 w-9"} ${x.lista ? "bg-cuero text-sobre-cuero" : "bg-papel text-cuero-texto"}`}
                  >
                    {x.lista ? "✓" : x.marca}
                  </span>
                )}
                <span className="flex min-w-0 flex-col">
                  <span className="font-bold">{x.titulo}</span>
                  {x.detalle && <span className={muchos ? "text-xs" : "text-sm"}>{x.detalle}</span>}
                </span>
              </button>
            </li>
          ))}
        </ul>
        {pie}
      </nav>
      <div className="min-w-0 lg:h-[27rem] print:h-auto">
        {lados.map((x) => (
          <section key={x.id} hidden={x.id !== actual} aria-label={x.titulo} className="panel relative lg:h-full lg:overflow-y-auto print:h-auto print:overflow-visible">
            {x.cuerpo}
          </section>
        ))}
      </div>
    </div>
  );
}
