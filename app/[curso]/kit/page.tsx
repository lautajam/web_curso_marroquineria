import type { Metadata } from "next";
import { Portada } from "@/components/Taller";
import { Kit } from "@/components/Kit";

export const metadata: Metadata = { title: "Materiales" };

export default function Pagina() {
  return (
    <>
      <Portada titulo="Materiales" />
      <div className="contenedor pt-8">
        <Kit />
      </div>
    </>
  );
}
