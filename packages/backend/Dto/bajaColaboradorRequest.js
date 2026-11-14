import { BadRequestError } from "../errors/AppError.js";
import { campoTextoRequerido } from "../validadoresZod/zodHelpers.js";
import { z } from "zod";

const bajaColaboradorSchema = z.object({
    personaColaboradoraId: campoTextoRequerido("personaColaboradoraId"),
    postulacionId: campoTextoRequerido("postulacionId"),
}).strict()

export class BajaColaboradorRequest {
    constructor(data) {
        const resultado = bajaColaboradorSchema.safeParse(data ?? {});
        if (!resultado.success) throw new BadRequestError(resultado.error.issues[0].message);
        Object.assign(this, resultado.data)
    }
}