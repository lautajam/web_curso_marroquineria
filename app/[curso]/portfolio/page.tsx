import type { Metadata } from "next";
import { Portfolio } from "@/components/Portfolio";

export const metadata: Metadata = { title: "Portfolio" };

export default function Pagina() {
  return (
    <div className="contenedor pt-6">
      <Portfolio />
    </div>
  );
}
