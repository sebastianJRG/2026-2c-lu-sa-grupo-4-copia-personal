import { BadRequestError } from "../errors/AppError.js";
import { z } from "zod";
import { campoTextoRequerido } from "../validadoresZod/zodHelpers.js";

const colectivoSchema = z.object({
    nombre: campoTextoRequerido("nombre"),
    descripcion: z.string().trim().default(''),
    tipoColectivo: campoTextoRequerido("tipo de colectivo"),
    pais: campoTextoRequerido("pais"),
    provincia: campoTextoRequerido("provincia"),
    ciudad: campoTextoRequerido("ciudad")
}).strict()

export class CrearColectivoRequest {
    constructor(data) {
        const resultado = colectivoSchema.safeParse(data ?? {});
        if (!resultado.success) throw new BadRequestError(resultado.error.issues[0].message);
        Object.assign(this, resultado.data)
    }
}
