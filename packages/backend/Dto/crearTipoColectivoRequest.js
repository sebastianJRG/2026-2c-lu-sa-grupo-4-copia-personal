import { BadRequestError } from "../errors/AppError.js";
import { z } from "zod";
import { campoTextoRequerido } from "../validadoresZod/zodHelpers.js";

const tipoColectivoSchema = z.object({
    nombre: campoTextoRequerido("nombre")
}).strict();

export class CrearTipoColectivoRequest {
    constructor(data) {
        const resultado = tipoColectivoSchema.safeParse(data ?? {});

        if (!resultado.success) {
            throw new BadRequestError(resultado.error.issues[0].message);
        }

        Object.assign(this, resultado.data);
    }
}