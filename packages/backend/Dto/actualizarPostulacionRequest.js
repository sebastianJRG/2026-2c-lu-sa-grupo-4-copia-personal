import { z } from "zod";
import { enumRequerido } from "../validadoresZod/zodHelpers.js";
import { EstadoPostulacion } from "../Models/estadoPostulacion.js";
import { BadRequestError } from "../errors/AppError.js";

const actualizarPostulacionSchema = z.object({
    estado: enumRequerido(EstadoPostulacion, "estado") 
}).strict();

export class ActualizarPostulacionRequest {
    constructor(data) {
        const resultado = actualizarPostulacionSchema.safeParse(data ?? {});
        if (!resultado.success) throw new BadRequestError(resultado.error.issues[0].message);
        Object.assign(this, resultado.data);
    }
}
