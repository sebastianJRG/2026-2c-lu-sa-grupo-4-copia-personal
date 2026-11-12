import { BadRequestError } from "../errors/AppError.js";
import { z } from "zod";
import { campoTextoRequerido } from "../validadoresZod/zodHelpers.js";

const colectivoSchema = z.object({
    nombre: campoTextoRequerido("nombre"),
    descripcion: z.string().trim().default(''),
    tipoColectivo: campoTextoRequerido("tipo de colectivo"),
    pais: z.string("pais debe ser un string").trim().optional(),
    provincia: z.string("provincia debe ser un string").trim().optional(),
    ciudad: z.string("ciudad debe ser un string").trim().optional()
}).strict().superRefine((colectivo, ctx) => {
    if (colectivo.provincia && !colectivo.pais) {
        ctx.addIssue({ code: "custom", path: ["provincia"], message: "Para indicar una provincia tenés que indicar el país" });
    }
    if (colectivo.ciudad && !colectivo.provincia) {
        ctx.addIssue({ code: "custom", path: ["ciudad"], message: "Para indicar una ciudad tenés que indicar la provincia" });
    }
})

export class CrearColectivoRequest {
    constructor(data) {
        const resultado = colectivoSchema.safeParse(data ?? {});
        if (!resultado.success) throw new BadRequestError(resultado.error.issues[0].message);
        Object.assign(this, resultado.data)
    }
}
