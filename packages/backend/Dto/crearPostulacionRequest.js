import { z } from "zod";
import { BadRequestError } from "../errors/AppError.js";
import { campoBooleanoRequerido, campoTextoRequerido } from "../validadoresZod/zodHelpers.js";

const postulacionSchema = z.object({
    esAnonima: campoBooleanoRequerido("esAnonima"),
    personaColaboradoraId: campoTextoRequerido("personaColaboradoraId"),
    perfilId: campoTextoRequerido("perfilId")
}).strict()

export class CrearPostulacionRequest {
    constructor(data) {
        const resultado = postulacionSchema.safeParse(data ?? {});
        if (!resultado.success) throw new BadRequestError(resultado.error.issues[0].message);
        Object.assign(this, resultado.data)
    }
}