import { z } from "zod";

const texto = z.string().min(1);
const url = z.url();

export const cursoSchema = z
  .strictObject({
    titulo: texto,
    subtitulo: texto,
    curso: z.int().optional(),
    slug: texto.optional(),
    requisitos: texto.optional(),
    datos: z.strictObject({
      semanas: z.int(),
      clases: z.int(),
      horasClase: z.number(),
      horasPractica: z.number(),
      proyectos: z.int(),
      costoCurso: z.number(),
      fechaPrecios: z.iso.date().nullable(),
      minimo: z.int().min(5).max(20).optional(),
    }),
    aprobacion: texto,
    unidades: z.array(z.strictObject({ n: z.int(), titulo: texto, semanas: texto, resultado: texto })),
    clases: z.array(
      z.strictObject({
        n: z.int(),
        semana: z.int(),
        unidad: z.int(),
        titulo: texto,
        objetivo: texto,
        materiales: z.array(texto).min(1),
        plan: z.array(z.strictObject({ min: z.int().positive(), actividad: texto })).min(1),
        claves: z.array(texto),
        pasos: z.array(texto).min(1),
        errores: z.array(z.strictObject({ error: texto, arreglo: texto })),
        videos: z.array(texto),
        tarea: texto,
        tareaMinutos: z.int(),
        listo: texto,
        proyecto: texto.nullable(),
      }),
    ),
    proyectos: z.array(
      z.strictObject({
        id: texto,
        titulo: texto,
        clase: z.int(),
        cuero: texto,
        molde: z
          .strictObject({
            titulo: texto,
            autor: texto,
            url,
            video: texto,
            cuero: texto,
            nota: z.string(),
            papel: z.string(),
          })
          .nullable(),
      }),
    ),
    rubrica: z.array(z.strictObject({ criterio: texto, niveles: z.tuple([texto, texto, texto, texto]) })),
    kit: z.array(
      z.strictObject({
        item: texto,
        etapa: z.int().positive(),
        estado: texto,
        precioVisto: z.number().nonnegative().nullable(),
        donde: z.string(),
        nota: z.string(),
      }),
    ),
    seguridad: z.array(texto),
    quiz: z.array(
      z.strictObject({
        unidad: z.int(),
        preguntas: z.array(
          z.strictObject({
            pregunta: texto,
            opciones: z.array(texto).min(2),
            correcta: z.int().nonnegative(),
            explicacion: texto,
          }),
        ),
      }),
    ),
    glosario: z.array(z.strictObject({ termino: texto, definicion: texto })),
    formulas: z.array(
      z.strictObject({ id: texto, nombre: texto, campos: z.array(texto), formula: texto, unidad: texto, nota: z.string() }),
    ),
    videos: z.record(
      z.string(),
      z.strictObject({
        id: texto,
        titulo: texto,
        canal: texto,
        duracion: texto.nullable(),
        idioma: texto,
        url,
        nota: z.string(),
      }),
    ),
    paginas: z.array(z.strictObject({ titulo: texto, sitio: texto, url, para: texto })),
  })
  .superRefine((c, ctx) => {
    const mal = (mensaje: string) => ctx.addIssue({ code: "custom", message: mensaje });
    const proyectos = new Set(c.proyectos.map((p) => p.id));
    const unidades = new Set(c.unidades.map((u) => u.n));
    if (c.clases.length !== c.datos.clases) mal(`Se esperaban ${c.datos.clases} clases`);
    c.clases.forEach((k, i) => {
      if (k.n !== i + 1) mal(`La clase en la posición ${i + 1} tiene n=${k.n}`);
      const min = k.plan.reduce((s, b) => s + b.min, 0);
      if (min !== 120) mal(`Clase ${k.n}: el plan suma ${min}, no 120`);
      if (!unidades.has(k.unidad)) mal(`Clase ${k.n}: unidad inexistente`);
      if (k.proyecto && !proyectos.has(k.proyecto)) mal(`Clase ${k.n}: proyecto inexistente`);
      for (const v of k.videos) if (!c.videos[v]) mal(`Clase ${k.n}: video "${v}" inexistente`);
    });
    for (const p of c.proyectos) {
      if (p.molde && !c.videos[p.molde.video]) mal(`${p.id}: video de molde inexistente`);
    }
    for (const q of c.quiz)
      for (const p of q.preguntas)
        if (p.correcta >= p.opciones.length) mal(`Cuestionario ${q.unidad}: respuesta fuera de rango`);
  });

export type Curso = z.infer<typeof cursoSchema>;
