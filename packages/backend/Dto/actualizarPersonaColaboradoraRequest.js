import { z } from "zod";
import { BadRequestError } from "../errors/AppError.js";
import { Pronombres } from "../Models/pronombres.js";
import { campoTextoRequerido, validarArray } from "../validadoresZod/zodHelpers.js";
import { CuentaSchema, MedioContactoSchema } from "./crearPersonaColaboradoraRequest.js";

const textoOpcionalONulo = (nombreCampo) => z.string(`${nombreCampo} debe ser un string`).trim().nullable().optional();

const actualizarPersonaColaboradoraSchema = z.object({
    nombreFantasia: textoOpcionalONulo("nombreFantasia"),
    nombre: textoOpcionalONulo("nombre"),
    apellido: textoOpcionalONulo("apellido"),
    pronombres: z.enum(Pronombres, `pronombres debe ser uno de ${Object.values(Pronombres).join(', ')}`).optional(),
    presentacion: z.string("presentacion debe ser un string").trim().optional(),
    cuentas: validarArray(CuentaSchema, "cuentas").optional(),
    habilidadesIds: validarArray(campoTextoRequerido("habilidadesIds"), "habilidadesIds").optional(),
    mediosContacto: validarArray(MedioContactoSchema, "mediosContacto").optional(),
    aceptaMensajeriaInterna: z.boolean("aceptaMensajeriaInterna debe ser un booleano").optional(),
})
    .strict()
    .refine(
        (data) => Object.keys(data).length > 0,
        { message: "debe enviarse al menos un campo para actualizar" }
    );

export class ActualizarPersonaColaboradoraRequest {
    constructor(data) {
        const resultado = actualizarPersonaColaboradoraSchema.safeParse(data ?? {});
        if (!resultado.success) throw new BadRequestError(resultado.error.issues[0].message);
        Object.assign(this, resultado.data);
    }
}
