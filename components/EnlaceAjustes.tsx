"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

/** En Ajustes el botón lleva de vuelta: no tiene sentido ofrecer la página en la que ya estás. */
export function EnlaceAjustes() {
  const enAjustes = usePathname().startsWith("/ajustes");
  return (
    <Link href={enAjustes ? "/" : "/ajustes/"} className="boton">
      {enAjustes ? "← Volver" : "Ajustes"}
    </Link>
  );
}
