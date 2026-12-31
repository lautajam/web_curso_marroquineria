import type { Metadata } from "next";
import { Portada } from "@/components/Taller";
import { Calculadoras } from "@/components/Calculadoras";

export const metadata: Metadata = { title: "Calculadoras" };

export default function Pagina() {
  return (
    <>
      <Portada titulo="Calculadoras">
        <p>Las cuentas del taller, con la cuenta escrita.</p>
      </Portada>
      <div className="contenedor pt-6 sm:pt-8">
        <Calculadoras />
      </div>
    </>
  );
}
