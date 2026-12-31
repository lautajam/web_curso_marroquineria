import type { Metadata } from "next";
import { RecetaMaquina } from "@/components/Propias";
import { Portada } from "@/components/Taller";
import { cursoDe, type Params } from "@/lib/pagina";

export const metadata: Metadata = { title: "Mi receta de máquina" };

export default async function Pagina({ params }: Params) {
  await cursoDe(params, "cuero3");
  return (
    <>
      <Portada titulo="Mi receta de máquina">
        <p>Probá en retazos y anotá.</p>
      </Portada>
      <div className="contenedor pt-8">
        <RecetaMaquina />
      </div>
    </>
  );
}
