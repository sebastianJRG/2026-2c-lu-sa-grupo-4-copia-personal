import { z } from "zod";
import { BadRequestError } from "../errors/AppError.js";
import { campoTextoRequerido, validarArray, enumRequerido } from "../validadoresZod/zodHelpers.js";
import { UnidadCompromiso } from "../Models/unidadCompromiso.js"; 
import { ModalidadColaboracion } from "../Models/modalidadColaboracion.js"; 

const actualizarPerfilSchema = z.object({
    nombre: campoTextoRequerido("nombre").optional(),

    descripcion: campoTextoRequerido("descripcion").optional(),

    unidadCompromiso: enumRequerido(UnidadCompromiso, "unidadCompromiso").optional(),

    cantidadHoras: z.number("cantidadHoras debe ser un numero")
        .min(1, "cantidadHoras debe ser mayor a 0")
        .optional(),

    modalidadesColaboracion: validarArray(
        enumRequerido(ModalidadColaboracion, "modalidadColaboracion"),
        "modalidadesColaboracion"
    ).optional(),

    habilidadesRequeridas: validarArray(
        z.number("habilidadesRequeridas debe ser un array de ids numericos"),
        "habilidadesRequeridas"
    ).optional(),

    habilidadesOpcionales: validarArray(
        z.number("habilidadesOpcionales debe ser un array de ids numericos"),
        "habilidadesOpcionales"
    ).optional()
})
    .strict()
    .refine(
        (data) => Object.keys(data).length > 0,
        { message: "debe enviarse al menos un campo para actualizar" }
    );

export class ActualizarPerfilRequest {
    constructor(data) {
        const resultado = actualizarPerfilSchema.safeParse(data ?? {});

        if (!resultado.success) {
            throw new BadRequestError(resultado.error.issues[0].message);
        }

        Object.assign(this, resultado.data);
    }
}