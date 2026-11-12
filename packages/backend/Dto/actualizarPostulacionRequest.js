import { z } from "zod";
import { enumRequerido } from "../validadoresZod/zodHelpers.js";
import { EstadoPostulacion } from "../Models/estadoPostulacion.js";
import { OrigenBaja } from "../Models/origenBaja.js";
import { BadRequestError } from "../errors/AppError.js";

const actualizarPostulacionSchema = z.object({
    estado: enumRequerido(EstadoPostulacion, "estado"),
    origenBaja: enumRequerido(OrigenBaja, "origenBaja").optional(),
}).strict().superRefine((data, ctx) => {
    const esBaja = data.estado === EstadoPostulacion.BAJA;
    if (esBaja && data.origenBaja === undefined) {
        ctx.addIssue({ code: "custom", path: ["origenBaja"], message: "origenBaja es requerido cuando el estado es BAJA" });
    }
    if (!esBaja && data.origenBaja !== undefined) {
        ctx.addIssue({ code: "custom", path: ["origenBaja"], message: "origenBaja solo se indica cuando el estado es BAJA" });
    }
});

export class ActualizarPostulacionRequest {
    constructor(data) {
        const resultado = actualizarPostulacionSchema.safeParse(data ?? {});
        if (!resultado.success) throw new BadRequestError(resultado.error.issues[0].message);
        Object.assign(this, resultado.data);
    }
}
