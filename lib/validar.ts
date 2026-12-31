// Se importa solo desde el servidor (layout): si algún JSON no cumple el esquema, el build falla.
import cuero1 from "@/content/cuero1.json";
import cuero2 from "@/content/cuero2.json";
import cuero3 from "@/content/cuero3.json";
import { cursoSchema } from "./esquema";

for (const json of [cuero1, cuero2, cuero3]) cursoSchema.parse(json);
