import { BadRequestError } from "../errors/AppError.js";
import { campoTextoRequerido } from "../validadoresZod/zodHelpers.js";
import { z } from "zod";

const bajaPostulacionSchema = z.object({
    postulacionId: campoTextoRequerido("postulacionId"),
}).strict()

export class BajaPostulacionRequest {
    constructor(data) {
        const resultado = bajaPostulacionSchema.safeParse(data ?? {});
        if (!resultado.success) throw new BadRequestError(resultado.error.issues[0].message);
        Object.assign(this, resultado.data)
    }
}