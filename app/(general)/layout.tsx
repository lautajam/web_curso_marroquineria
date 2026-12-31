import Link from "next/link";
import { EnlaceAjustes } from "@/components/EnlaceAjustes";

export default function General({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="no-imprimir border-b border-linea bg-fondo">
        <div className="contenedor flex min-h-14 items-center justify-between gap-4 py-1 sm:min-h-16 sm:py-2">
          <Link href="/" className="flex min-h-11 items-center font-serif text-xl font-bold">
            Marroquinería
          </Link>
          <EnlaceAjustes />
        </div>
      </header>
      <main id="contenido" className="pb-3">
        {children}
      </main>
    </>
  );
}
