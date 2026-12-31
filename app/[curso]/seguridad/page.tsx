import type { Metadata } from "next";
import { Portada, Remache } from "@/components/Taller";
import { cursoDe, type Params } from "@/lib/pagina";

export const metadata: Metadata = { title: "Seguridad" };

export default async function Pagina({ params }: Params) {
  const { curso } = await cursoDe(params);
  return (
    <>
      <Portada titulo="Seguridad" />
      <ol className="contenedor max-w-3xl space-y-4 pt-8 text-xl">
        {curso.seguridad.map((r, i) => (
          <li key={r} className="panel flex max-w-none items-center gap-4">
            <Remache>{i + 1}</Remache>
            {r}
          </li>
        ))}
      </ol>
    </>
  );
}
