import { z } from "zod";
import { BadRequestError } from "../errors/AppError.js";
import { campoTextoRequerido } from "../validadoresZod/zodHelpers.js";

const filtroSchema = z.object({
    personaColaboradoraId: campoTextoRequerido("personaColaboradoraId").optional(),
    colectivoId: campoTextoRequerido("colectivoId").optional(),
}).superRefine((data, ctx) => {
    const cantidad = [data.personaColaboradoraId, data.colectivoId].filter((valor) => valor !== undefined).length;
    if (cantidad === 0) {
        ctx.addIssue({ code: "custom", message: "Indicá personaColaboradoraId (recibidas) o colectivoId (enviadas)" });
    }
    if (cantidad === 2) {
        ctx.addIssue({ code: "custom", message: "Indicá personaColaboradoraId o colectivoId, no los dos" });
    }
});

export class ObtenerNotificacionesRequest {
    constructor(data) {
        const resultado = filtroSchema.safeParse(data ?? {});
        if (!resultado.success) throw new BadRequestError(resultado.error.issues[0].message);
        Object.assign(this, resultado.data);
    }
}
