import type { Metadata } from "next";
import { Portada } from "@/components/Taller";
import { ListaCuestionarios } from "@/components/Cuestionario";

export const metadata: Metadata = { title: "Cuestionarios" };

export default function Pagina() {
  return (
    <>
      <Portada titulo="Cuestionarios">
        <p>Tres preguntas por unidad.</p>
      </Portada>
      <div className="contenedor max-w-3xl pt-8">
        <ListaCuestionarios />
      </div>
    </>
  );
}
