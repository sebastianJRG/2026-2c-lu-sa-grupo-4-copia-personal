import { z } from "zod";
import { BadRequestError } from "../errors/AppError.js";
import { campoTextoRequerido, validarArray, campoBooleanoRequerido } from "../validadoresZod/zodHelpers.js";

const proyectoSchema = z
    .object({
        titulo: campoTextoRequerido("titulo"),
        descripcion: z.string().trim().default(""),
        fechaAlta: z.iso
            .date("fechaAlta debe ser en formato aaaa-mm-dd")
            .default(() => new Date().toISOString().split("T")[0]),
        fechaCierre: z.iso.date().optional(),
        colectivoId: campoTextoRequerido("colectivoId"),
        perfiles: validarArray(campoTextoRequerido("perfiles"), "perfiles").min(
            1,
            "perfiles debe tener por lo menos un elemento",
        ),
        busquedaAbierta: campoBooleanoRequerido("busquedaAbierta"),
        busquedaAbiertaHasta: z.iso.date().nullable().optional(),
        urlRepositorio: z
            .url("Ingresá una URL válida para el repositorio")
            .refine(
                (url) => url.startsWith("https://"),
                "El repositorio debe utilizar HTTPS"
            )
            .nullable()
            .optional(),
        urlProduccion: z
            .url("Ingresá una URL válida para el sistema publicado")
            .refine(
                (url) => url.startsWith("https://"),
                "El sistema publicado debe utilizar HTTPS"
            )
            .nullable()
            .optional(),
    })
    .strict();

export class CrearProyectoRequest {
    constructor(data) {
        const resultado = proyectoSchema.safeParse(data ?? {});
        if (!resultado.success) throw new BadRequestError(resultado.error.issues[0].message);
        Object.assign(this, resultado.data);
    }
}
