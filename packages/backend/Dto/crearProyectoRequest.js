import { BadRequestError } from "../errors/AppError.js";
import { z } from "zod";
import { validarArray, campoTextoRequerido, enumRequerido } from "../validadoresZod/zodHelpers.js";

const proyectoSchema = z.object({
    titulo: campoTextoRequerido("titulo"),
    descripcion: z.string().trim().default(""),
    fechaAlta: z.iso.date("fechaAlta debe ser en formato aaaa-mm-dd").default(() => new Date().toISOString().split('T')[0]),
    fechaCierre: z.iso.date().optional(),
    colectivoId: z.number({
        error: (iss) => {
            if (iss.code === "invalid_type") {
                return iss.input === undefined ? `colectivoId es requerido` : `colectivoId debe ser un numero`
            }
            return undefined;
        }
    }),
    perfiles: validarArray(z.number("perfiles deben ser numeros"), "perfiles").min(1,"perfiles debe tener por lo menos un elemento"),
}).strict()


export class CrearProyectoRequest {
    constructor(data) {
        const resultado = proyectoSchema.safeParse(data ?? {});
        if (!resultado.success) throw new BadRequestError(resultado.error.issues[0].message);       
        Object.assign(this, resultado.data)
    }
}
