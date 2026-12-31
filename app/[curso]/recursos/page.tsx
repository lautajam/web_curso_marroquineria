import type { Metadata } from "next";
import { Recursos } from "@/components/Recursos";
import { Portada } from "@/components/Taller";
import { CUADERNILLO } from "@/lib/curso";
import { cursoDe, type Params } from "@/lib/pagina";

export const metadata: Metadata = { title: "Recursos" };

export default async function Pagina({ params }: Params) {
  const { slug } = await cursoDe(params);
  return (
    <>
      <Portada titulo="Recursos">
        <a className="boton boton-sobre" href={CUADERNILLO[slug]} download>
          Descargar el cuadernillo
        </a>
      </Portada>
      <div className="contenedor pt-8">
        <Recursos />
      </div>
    </>
  );
}
