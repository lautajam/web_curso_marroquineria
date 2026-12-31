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
        <p>Para consultar cuando haga falta.</p>
      </Portada>
      <div className="contenedor pt-4">
        <Recursos cuadernillo={CUADERNILLO[slug]} />
      </div>
    </>
  );
}
