import { z } from "zod";
import { BadRequestError } from "../errors/AppError.js";
import { campoTextoRequerido } from "../validadoresZod/zodHelpers.js";

const notificacionSchema = z.object({
    colectivoId: z.number({
        error: (iss) => iss.input === undefined ? "colectivoId es requerido" : "colectivoId debe ser un numero"
    }),
    perfilId: z.number("perfilId debe ser un numero").optional(),
    contenido: campoTextoRequerido("contenido"),
}).strict()

export class CrearNotificacionRequest {
    constructor(data) {
        const resultado = notificacionSchema.safeParse(data ?? {});
        if (!resultado.success) throw new BadRequestError(resultado.error.issues[0].message);
        Object.assign(this, resultado.data);
    }
}
