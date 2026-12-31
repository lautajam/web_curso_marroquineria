// Después de `next build`: genera out/sw.js con la lista de archivos para usar sin conexión.
import { createHash } from "node:crypto";
import { copyFileSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

const salida = "out";
// Al compilar en Windows, Next deja "__next.a/b.txt" pero el navegador pide "__next.a.b.txt".
for (const d of readdirSync(salida, { recursive: true, withFileTypes: true })) {
  if (!d.isFile()) continue;
  const partes = relative(salida, join(d.parentPath, d.name)).split(sep);
  const i = partes.findIndex((p) => p.startsWith("__next."));
  if (i >= 0 && i < partes.length - 1)
    copyFileSync(join(salida, ...partes), join(salida, ...partes.slice(0, i), partes.slice(i).join(".")));
}

const archivos = readdirSync(salida, { recursive: true, withFileTypes: true })
  .filter((d) => d.isFile())
  .map((d) => join(d.parentPath, d.name))
  .filter((f) => !f.endsWith("sw.js"))
  // Los moldes pesados (unos 40 MB) se guardan recién cuando se abren.
  .filter((f) => !/moldes[\\/](intermedio|avanzado)[\\/]/.test(f))
  .sort();

const hash = createHash("sha256");
const urls = archivos.map((f) => {
  hash.update(f).update(readFileSync(f));
  const ruta = "/" + relative(salida, f).split(sep).map(encodeURIComponent).join("/");
  return ruta.endsWith("/index.html") ? ruta.slice(0, -"index.html".length) : ruta;
});

const sw = readFileSync("scripts/sw-plantilla.js", "utf8")
  .replace("__VERSION__", hash.digest("hex").slice(0, 12))
  .replace("__ARCHIVOS__", JSON.stringify(urls));
writeFileSync(join(salida, "sw.js"), sw);
console.log(`sw.js: ${urls.length} archivos para usar sin conexión`);
