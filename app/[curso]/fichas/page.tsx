import type { Metadata } from "next";
import { Fichas } from "@/components/Propias";
import { Portada } from "@/components/Taller";
import { cursoDe, type Params } from "@/lib/pagina";

export const metadata: Metadata = { title: "Fichas técnicas" };

export default async function Pagina({ params }: Params) {
  await cursoDe(params, "cuero3");
  return (
    <>
      <Portada titulo="Fichas técnicas">
        <p>Una ficha por modelo.</p>
      </Portada>
      <div className="contenedor pt-4">
        <Fichas />
      </div>
    </>
  );
}
