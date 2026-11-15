import { z } from "zod";
import { BadRequestError } from "../errors/AppError.js";
import { campoTextoRequerido } from "../validadoresZod/zodHelpers.js";

const textoOpcionalONulo = (nombreCampo) => z.string(`${nombreCampo} debe ser un string`).trim().nullable().optional();

const actualizarColectivoSchema = z.object({
    nombre: campoTextoRequerido("nombre").optional(),
    descripcion: z.string("descripcion debe ser un string").trim().optional(),
    tipoColectivo: campoTextoRequerido("tipo de colectivo").optional(),
    pais: textoOpcionalONulo("pais"),
    provincia: textoOpcionalONulo("provincia"),
    ciudad: textoOpcionalONulo("ciudad"),
})
    .strict()
    .refine(
        (data) => Object.keys(data).length > 0,
        { message: "debe enviarse al menos un campo para actualizar" }
    );

export class ActualizarColectivoRequest {
    constructor(data) {
        const resultado = actualizarColectivoSchema.safeParse(data ?? {});
        if (!resultado.success) throw new BadRequestError(resultado.error.issues[0].message);
        Object.assign(this, resultado.data);
    }
}
