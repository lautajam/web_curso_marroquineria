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
        {arte && <div className="w-28 flex-none rounded-xl bg-papel p-2 md:w-48">{arte}</div>}
      </div>
    </header>
  );
}
