import type { Metadata } from "next";
import { Ajustes } from "@/components/Ajustes";
import { Portada } from "@/components/Taller";

export const metadata: Metadata = { title: "Ajustes" };

export default function Pagina() {
  return (
    <>
      <Portada titulo="Ajustes">
        <p>Todo se guarda solo, en este navegador.</p>
      </Portada>
      <div className="contenedor pt-4">
        <Ajustes />
      </div>
    </>
  );
}
