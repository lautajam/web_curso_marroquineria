import Link from "next/link";

export default function General({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="no-imprimir border-b-2 border-linea bg-fondo">
        <div className="contenedor flex min-h-14 items-center justify-between gap-4 py-1 sm:min-h-16 sm:py-2">
          <Link href="/" className="flex min-h-11 items-center font-serif text-xl font-bold">
            Marroquinería
          </Link>
          <Link href="/ajustes/" className="boton text-sm">
            Ajustes
          </Link>
        </div>
      </header>
      <main id="contenido" className="pb-12">
        {children}
      </main>
    </>
  );
}
