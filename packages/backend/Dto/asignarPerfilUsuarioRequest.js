import { BadRequestError } from "../errors/AppError.js";
import { z } from "zod";

const MONGO_ID_REGEX = /^[0-9a-fA-F]{24}$/;

const asignarPerfilSchema = z.object({
    perfilId: z.string({
        required_error: "El campo perfilId es obligatorio",
        invalid_type_error: "El perfilId debe ser una cadena de texto"
    }).regex(MONGO_ID_REGEX, "El ID de perfil proporcionado tiene un formato inválido")
}).strict();

export class AsignarPerfilUsuarioRequest {
    constructor(data) {
        const resultado = asignarPerfilSchema.safeParse(data ?? {});
        if (!resultado.success) throw new BadRequestError(resultado.error.issues[0].message);
        Object.assign(this, resultado.data);
    }
}