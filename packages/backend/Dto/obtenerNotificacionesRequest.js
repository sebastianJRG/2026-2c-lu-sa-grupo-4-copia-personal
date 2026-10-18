import { z } from "zod";
import { BadRequestError } from "../errors/AppError.js";
import { campoTextoRequerido } from "../validadoresZod/zodHelpers.js";

const filtroSchema = z.object({
    personaColaboradoraId: campoTextoRequerido("personaColaboradoraId"),
})

export class ObtenerNotificacionesRequest {
    constructor(data) {
        const resultado = filtroSchema.safeParse(data ?? {});
        if (!resultado.success) throw new BadRequestError(resultado.error.issues[0].message);
        Object.assign(this, resultado.data);
    }
}
