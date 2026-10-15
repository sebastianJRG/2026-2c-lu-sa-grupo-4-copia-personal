import { BadRequestError } from "../errors/AppError.js";
import { Pronombres } from "../Models/pronombres.js";
import { TipoCuenta } from "../Models/tipoCuenta.js";
import { TipoMedioContacto } from "../Models/tipoMedioContacto.js";
import { z } from "zod";
import { campoTextoRequerido, enumRequerido, validarArray } from "../validadoresZod/zodHelpers.js";

const Cuenta = z.object({
    nombreUsuario: campoTextoRequerido("nombreUsuario"),
    tipoCuenta: enumRequerido(TipoCuenta, "tipoCuenta")
}, 
{ error: (iss) => {
    if (iss.code === "invalid_type") {
        return iss.input === undefined ? `cuenta es requerido` : `cuenta debe contener nombreUsuario y tipoCuenta`
    }
    return undefined
}});

const MedioContactoSchema = z.object({
    tipo: enumRequerido(TipoMedioContacto, "tipo"),
    valor: campoTextoRequerido("valor")
});

const personaColaboradoraSchema = z.object({
    nombreFantasia: z.string("nombreFantasia debe ser string").optional(),
    nombre: campoTextoRequerido("nombre"),
    apellido: campoTextoRequerido("apellido"),
    pronombres: z.enum(Pronombres, `pronombres debe ser uno de ${Object.values(Pronombres).join(', ')}`).default(Pronombres.OTHERS),
    presentacion: z.string("presentacion debe ser un string").default(""),
    cuentas: validarArray(Cuenta, "cuentas").default([]),
    habilidadesIds: validarArray(z.number("habilidadesIds deben ser numeros"), "habilidadesIds"),
    mediosContacto: validarArray(
        MedioContactoSchema,
        "mediosContacto"
    ).default([]),
    aceptaMensajeriaInterna: z.boolean().default(false)
}).strict()

export class CrearPersonaColaboradoraRequest {
    constructor(data) {
        const resultado = personaColaboradoraSchema.safeParse(data ?? {});
        if (!resultado.success) throw new BadRequestError(resultado.error.issues[0].message);  
        Object.assign(this, resultado.data);
    }
}
