import type { Metadata } from "next";
import { Programa } from "@/components/Programa";
import { Portada } from "@/components/Taller";
import { cursoDe, type Params } from "@/lib/pagina";

export const metadata: Metadata = { title: "Programa" };

export default async function Pagina({ params }: Params) {
  const { curso } = await cursoDe(params);
  return (
    <>
      <Portada titulo="Programa">
        <p>
          {curso.datos.semanas} semanas, {curso.datos.clases} clases, {curso.datos.proyectos} proyectos.
        </p>
      </Portada>
      <div className="contenedor pt-10">
        <Programa />
      </div>
    </>
  );
}
