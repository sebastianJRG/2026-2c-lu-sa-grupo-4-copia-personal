import { BadRequestError } from "../errors/AppError.js";
import { z } from "zod";
import { campoTextoRequerido } from "../validadoresZod/zodHelpers.js";

const provinciaSchema = z.object({
    nombre: campoTextoRequerido("nombre")
}).strict();

export class CrearProvinciaRequest {
    constructor(data) {
        const resultado = provinciaSchema.safeParse(data ?? {});

        if (!resultado.success) {
            throw new BadRequestError(resultado.error.issues[0].message);
        }

        Object.assign(this, resultado.data);
    }
}