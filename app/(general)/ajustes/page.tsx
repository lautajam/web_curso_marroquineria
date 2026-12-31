import type { Metadata } from "next";
import { Ajustes } from "@/components/Ajustes";
import { Portada } from "@/components/Taller";

export const metadata: Metadata = { title: "Ajustes" };

export default function Pagina() {
  return (
    <>
      <Portada angosta titulo="Ajustes" />
      <div className="contenedor max-w-3xl pt-4">
        <Ajustes />
      </div>
    </>
  );
}
