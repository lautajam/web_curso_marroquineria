# Marroquinería

Web personal de tres cursos: inicial, intermedio y avanzado. El contenido sale de `content/cuero1.json`,
`cuero2.json` y `cuero3.json`. El intermedio se abre al aprobar el inicial, y el avanzado al aprobar los dos:
todas las clases, todos los proyectos puntuados y el promedio mínimo (12, 14 y 15).

```bash
npm install      # una sola vez
npm run dev      # para trabajar en la web
npm run build    # genera la carpeta out/ (lista para subir a un hosting estático)
npm start        # abre out/ en http://localhost:3000
npm test && npm run lint
```

## Moldes

Los PDF de MAKESUPPLY van en `public/moldes/`, solo para uso propio; este repositorio no los incluye. El autor permite usarlos y vender las piezas,
pero **no redistribuir el molde**. Antes de subir la web a un hosting público, borrá esa carpeta y volvé a correr
`npm run build`: cada proyecto queda solo con el enlace al autor. La carpeta está en `.gitignore`: en una copia nueva, cada
proyecto muestra solo el enlace al autor hasta que copies los PDF ahí.

## Tu avance

Vive en el navegador (`localStorage` y IndexedDB), separado por dirección: lo que hagas en `localhost` no aparece en
otro dominio. Para pasarlo, usá Ajustes → Exportar e Importar.

## Sin conexión

Con la web construida (no en `npm run dev`), las páginas, los cuadernillos y los moldes funcionan sin conexión.
Los videos no. En el celular hace falta abrirla desde una dirección `https://` para instalarla.
