import { z } from "zod";
import { BadRequestError } from "../errors/AppError.js";
import { campoTextoRequerido } from "../validadoresZod/zodHelpers.js";

const actualizarHitoSchema = z.object({
    fecha: z.iso.date("fecha debe ser en formato aaaa-mm-dd").optional(),

    porcentajeConcrecion: z.number(
        "porcentajeConcrecion debe ser un numero"
    )
        .min(0, "porcentajeConcrecion debe ser mayor o igual a 0")
        .max(100, "porcentajeConcrecion debe ser menor o igual a 100")
        .optional(),

    descripcion: campoTextoRequerido("descripcion").optional()
})
    .strict()
    .refine(
        (data) => Object.keys(data).length > 0,
        { message: "debe enviarse al menos un campo para actualizar" }
    );

export class ActualizarHitoRequest {
    constructor(data) {
        const resultado = actualizarHitoSchema.safeParse(data ?? {});

        if (!resultado.success) {
            throw new BadRequestError(resultado.error.issues[0].message);
        }

        Object.assign(this, resultado.data);
    }
}