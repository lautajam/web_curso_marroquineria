import type { Metadata } from "next";
import { Portada } from "@/components/Taller";
import { ListaProyectos } from "@/components/ListaProyectos";
import { cursoDe, type Params } from "@/lib/pagina";

export const metadata: Metadata = { title: "Proyectos" };

export default async function Pagina({ params }: Params) {
  const { curso } = await cursoDe(params);
  return (
    <>
      <Portada titulo="Proyectos">
        <p>{curso.proyectos.length} piezas para hacer en este curso.</p>
      </Portada>
      <div className="contenedor pt-4">
        <ListaProyectos />
      </div>
    </>
  );
}
