import { z } from "zod";
import { BadRequestError } from "../errors/AppError.js";

const actualizarProyectoSchema = z.object({
    titulo: z.string()
        .trim()
        .min(1, "titulo no puede estar vacío")
        .optional(),

    descripcion: z.string().trim().optional(),

    busquedaAbierta: z.boolean().optional(),

    busquedaAbiertaHasta: z.iso.date()
        .nullable()
        .optional(),
})
    .strict()
    .refine(
        data => Object.keys(data).length > 0,
        { message: "Debe enviar al menos un campo para actualizar" }
    );

export class ActualizarProyectoRequest {
    constructor(data) {
        const resultado = actualizarProyectoSchema.safeParse(data ?? {});

        if (!resultado.success) {
            throw new BadRequestError(resultado.error.issues[0].message);
        }

        Object.assign(this, resultado.data);
    }
}