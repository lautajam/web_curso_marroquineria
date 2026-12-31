import type { Metadata } from "next";
import { DisenadorTachas } from "@/components/Propias";
import { Portada } from "@/components/Taller";
import { cursoDe, type Params } from "@/lib/pagina";

export const metadata: Metadata = { title: "Diseñador de tachas" };

export default async function Pagina({ params }: Params) {
  await cursoDe(params, "cuero2");
  return (
    <>
      <Portada titulo="Diseñador de tachas">
        <p>El patrón, con la cantidad y la separación real.</p>
      </Portada>
      <div className="contenedor pt-4">
        <DisenadorTachas />
      </div>
    </>
  );
}
