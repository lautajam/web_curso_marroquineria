import Link from "next/link";
import { EnlaceAjustes } from "@/components/EnlaceAjustes";
import { Marca } from "@/components/Taller";

export default function General({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="no-imprimir border-b border-linea bg-superficie shadow-sm">
        <div className="contenedor flex min-h-18 items-center justify-between gap-4 py-2">
          <Link href="/" className="flex min-h-11 items-center">
            <Marca abajo="Marroquinería" />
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
