import type { Cronometro } from "@/lib/useCronometro";
import type { Clase } from "@/lib/curso";
import { reloj } from "@/lib/cronometro";

const previo = (plan: Clase["plan"], i: number) => plan.slice(0, i).reduce((s, b) => s + b.min * 60000, 0);

export function BarraPlan({ plan, crono, compacta = false }: { plan: Clase["plan"]; crono: Cronometro; compacta?: boolean }) {
  const actual = plan[crono.bloque];
  const usado = crono.ms > 0 || crono.corriendo;
  return (
    <div>
      <div className="flex h-4 gap-0.5" aria-hidden="true">
        {plan.map((b, i) => {
          const avance = Math.min(1, Math.max(0, (crono.ms - previo(plan, i)) / (b.min * 60000)));
          return (
            <span key={i} style={{ flexGrow: b.min, flexBasis: 0 }} className="relative overflow-hidden rounded-sm bg-linea">
              <span className="absolute inset-y-0 left-0 bg-hilo" style={{ width: `${avance * 100}%` }} />
            </span>
          );
        })}
      </div>
      <p className={compacta ? "mt-2" : "mt-3"}>
        <span className="font-bold tabular-nums" style={{ fontSize: compacta ? "2rem" : "1.75rem" }} role="timer">
          {crono.terminado ? "Tiempo cumplido" : reloj(crono.resta)}
        </span>{" "}
        <span aria-live="polite" className="max-sm:block">
          Bloque {crono.bloque + 1} de {plan.length}: {actual.actividad} ({actual.min} min)
        </span>
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" className="boton" onClick={crono.alternar} disabled={crono.terminado}>
          {crono.corriendo ? "Pausar reloj" : usado ? "Seguir reloj" : "Iniciar reloj"}
        </button>
        <button type="button" className="boton" onClick={crono.saltear} disabled={crono.terminado}>
          Saltear bloque
        </button>
        {usado && !compacta && (
          <button type="button" className="boton" onClick={crono.reiniciar}>
            Reiniciar reloj
          </button>
        )}
      </div>
    </div>
  );
}
