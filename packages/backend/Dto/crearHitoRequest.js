import { z } from "zod";
import { BadRequestError } from "../errors/AppError.js";
import { campoTextoRequerido } from "../validadoresZod/zodHelpers.js";

const hitoSchema = z.object({
    fecha: z.iso.date("fecha debe ser en formato aaaa-mm-dd"),

    porcentajeConcrecion: z.number("porcentajeConcrecion debe ser un numero")
        .min(0, "porcentajeConcrecion debe ser mayor o igual a 0")
        .max(100, "porcentajeConcrecion debe ser menor o igual a 100"),

    descripcion: campoTextoRequerido("descripcion"),

    proyectoId: z.number({
        error: (iss) => {
            if (iss.code === "invalid_type") {
                return iss.input === undefined
                    ? "proyectoId es requerido"
                    : "proyectoId debe ser un numero";
            }

            return undefined;
        }
    })
}).strict();

export class CrearHitoRequest {
    constructor(data) {
        const resultado = hitoSchema.safeParse(data ?? {});

        if (!resultado.success) {
            throw new BadRequestError(resultado.error.issues[0].message);
        }

        Object.assign(this, resultado.data);
    }
}