import { BadRequestError } from "../errors/AppError.js";
import { Pronombres } from "../Models/pronombres.js";
import { TipoCuenta } from "../Models/tipoCuenta.js";
import { TipoMedioContacto } from "../Models/tipoMedioContacto.js";
import { z } from "zod";
import { campoTextoRequerido, enumRequerido, validarArray } from "../validadoresZod/zodHelpers.js";

export const MENSAJE_NOMBRE = "Indicá un nombre de fantasía, o nombre y apellido";

export const CuentaSchema = z.object({
    nombreUsuario: campoTextoRequerido("nombreUsuario"),
    tipoCuenta: enumRequerido(TipoCuenta, "tipoCuenta")
}, 
{ error: (iss) => {
    if (iss.code === "invalid_type") {
        return iss.input === undefined ? `cuenta es requerido` : `cuenta debe contener nombreUsuario y tipoCuenta`
    }
    return undefined
}});

export const MedioContactoSchema = z.object({
    tipo: enumRequerido(TipoMedioContacto, "tipo"),
    valor: campoTextoRequerido("valor")
});

const personaColaboradoraSchema = z.object({
    nombreFantasia: z.string("nombreFantasia debe ser string").optional(),
    nombre: z.string("nombre debe ser un string").trim().optional(),
    apellido: z.string("apellido debe ser un string").trim().optional(),
    pronombres: z.enum(Pronombres, `pronombres debe ser uno de ${Object.values(Pronombres).join(', ')}`).default(Pronombres.OTHERS),
    presentacion: z.string("presentacion debe ser un string").default(""),
    cuentas: validarArray(CuentaSchema, "cuentas").default([]),
    habilidadesIds: validarArray(campoTextoRequerido("habilidadesIds"), "habilidadesIds").default([]),
    mediosContacto: validarArray(
        MedioContactoSchema,
        "mediosContacto"
    ).default([]),
    aceptaMensajeriaInterna: z.boolean().default(false)
}).strict().superRefine((persona, ctx) => {
    if (!persona.nombreFantasia?.trim() && !(persona.nombre && persona.apellido)) {
        ctx.addIssue({ code: "custom", path: ["nombreFantasia"], message: MENSAJE_NOMBRE });
    }
})

export class CrearPersonaColaboradoraRequest {
    constructor(data) {
        const resultado = personaColaboradoraSchema.safeParse(data ?? {});
        if (!resultado.success) throw new BadRequestError(resultado.error.issues[0].message);  
        Object.assign(this, resultado.data);
    }
}
