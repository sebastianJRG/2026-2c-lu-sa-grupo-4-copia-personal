import { z } from "zod";
import { BadRequestError } from "../errors/AppError.js";
import { campoBooleanoRequerido, campoTextoRequerido } from "../validadoresZod/zodHelpers.js";

const colaboracionSchema = z.object({
    personaColaboradoraId: campoTextoRequerido("personaColaboradoraId"),
    proyectoId: campoTextoRequerido("proyectoId"),
    anonimidad: campoBooleanoRequerido("anonimidad")
}).strict()

export class CrearColaboracionRequest {
    constructor(data) {
        const resultado = colaboracionSchema.safeParse(data ?? {});
        if (!resultado.success) throw new BadRequestError(resultado.error.issues[0].message);
        Object.assign(this, resultado.data)
    }
}