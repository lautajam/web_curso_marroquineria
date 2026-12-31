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

Los PDF de `public/moldes/` son de MAKESUPPLY, Claridge Leather, Artemis Antler y FavoreLeather, y se incluyen con
permiso de cada autor. Ese permiso no se extiende a quien copie el repositorio: para otro uso, bajalos desde la página
del autor.

## Tu avance

Vive en el navegador (`localStorage` y IndexedDB), separado por dirección: lo que hagas en `localhost` no aparece en
otro dominio. Para pasarlo, usá Ajustes → Exportar e Importar.

## Sin conexión

Con la web construida (no en `npm run dev`), las páginas, los cuadernillos y los moldes del curso inicial funcionan sin conexión.
Los moldes del intermedio y del avanzado, una vez que los abriste.
Los videos no. En el celular hace falta abrirla desde una dirección `https://` para instalarla.
