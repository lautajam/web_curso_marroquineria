/** Piezas comunes del taller: remaches, portadas de cuero y títulos. */

export function Remache({ className = "", children }: { className?: string; children?: React.ReactNode }) {
  return (
    <span className={`relative inline-grid h-9 w-9 flex-none sm:h-11 sm:w-11 place-items-center rounded-full bg-cuero font-serif font-bold text-sobre-cuero shadow-[0_3px_0_var(--cuero-hondo)] ${className}`} aria-hidden="true">
      {children ?? <span className="h-3.5 w-3.5 rounded-full bg-[#d8d2c8] shadow-[inset_0_-3px_0_#8d867c]" />}
    </span>
  );
}

export function Portada({ titulo, children, arte }: { titulo: React.ReactNode; children?: React.ReactNode; arte?: React.ReactNode }) {
  return (
    <header className="banda no-imprimir">
      <div className="contenedor flex items-center justify-between gap-4 sm:gap-6">
        <div className="min-w-0 flex-1">
          <h1 style={{ fontSize: "clamp(1.75rem, 7vw, 3.5rem)" }}>{titulo}</h1>
          {children && <div className="mt-2 sm:mt-3 sm:text-xl">{children}</div>}
        </div>
        {arte && <div className="w-28 flex-none -rotate-2 rounded-2xl bg-papel p-2 sm:p-3 text-tinta shadow-[0_10px_0_var(--cuero-hondo)] md:w-72">{arte}</div>}
      </div>
    </header>
  );
}
