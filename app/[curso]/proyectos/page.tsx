import type { Metadata } from "next";
import { Portada } from "@/components/Taller";
import { ListaProyectos } from "@/components/ListaProyectos";

export const metadata: Metadata = { title: "Proyectos" };

export default function Pagina() {
  return (
    <>
      <Portada titulo="Proyectos" />
      <div className="contenedor pt-8">
        <ListaProyectos />
      </div>
    </>
  );
}
