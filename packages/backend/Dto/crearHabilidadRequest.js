import { BadRequestError } from "../errors/AppError.js";
import { z } from "zod";
import { campoTextoRequerido } from "../validadoresZod/zodHelpers.js";

const habilidadSchema = z.object({
    titulo: campoTextoRequerido("titulo"),
    codigo: campoTextoRequerido("codigo"),
    descripcion: z.string().trim().default("")
}).strict()


export class CrearHabilidadRequest {
    constructor(data) {
        const resultado = habilidadSchema.safeParse(data ?? {});                
        if (!resultado.success) throw new BadRequestError(resultado.error.issues[0].message);
        Object.assign(this, resultado.data)
    }
}
