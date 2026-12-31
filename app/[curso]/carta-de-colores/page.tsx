import type { Metadata } from "next";
import { CartaDeColores } from "@/components/Propias";
import { Portada } from "@/components/Taller";
import { cursoDe, type Params } from "@/lib/pagina";

export const metadata: Metadata = { title: "Carta de colores" };

export default async function Pagina({ params }: Params) {
  await cursoDe(params, "cuero2");
  return (
    <>
      <Portada titulo="Carta de colores">
        <p>Una muestra por tintura, con su foto.</p>
      </Portada>
      <div className="contenedor pt-8">
        <CartaDeColores />
      </div>
    </>
  );
}
