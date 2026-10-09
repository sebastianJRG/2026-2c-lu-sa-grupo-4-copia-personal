import { z } from "zod";
import { validarArray, campoTextoRequerido, enumRequerido } from "../validadoresZod/zodHelpers.js";
import { BadRequestError } from "../errors/AppError.js";
import { UnidadCompromiso } from "../Models/unidadCompromiso.js";
import { ModalidadColaboracion } from "../Models/modalidadColaboracion.js";

const perfilSchema = z.object({
    nombre: campoTextoRequerido("nombre"),
    descripcion: z.string().trim().default(""),
    unidadCompromiso: enumRequerido(UnidadCompromiso,"unidadCompromiso"),
    cantidadHoras: z.number("cantidadHoras debe ser un numero").nonnegative("cantidadHoras debe ser un numero mayor a 0"),
    modalidadesColaboracion: validarArray(enumRequerido(ModalidadColaboracion,"modalidadesColaboracion"), "modalidadesColaboracion").min(1,"modalidesColaboracion debe tener por lo menos un elemento"),
    habilidadesRequeridas: validarArray(z.number("habilidadesRequeridas deben ser numeros"), "habilidadesRequeridas").min(1,"habilidadesRequeridas debe tener por lo menos un elemento"),
    habilidadesOpcionales: validarArray(z.number("habilidadesOpcionales deben ser numeros"), "habilidadesOpcionales"),
}).strict()

export class CrearPerfilRequest {
    constructor(data) {
        const resultado = perfilSchema.safeParse(data ?? {});
        if (!resultado.success) throw new BadRequestError(resultado.error.issues[0].message);       
        Object.assign(this, resultado.data)
    }
}