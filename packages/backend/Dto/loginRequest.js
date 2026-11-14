import { BadRequestError } from "../errors/AppError.js";
import { z } from "zod";
import { campoTextoRequerido } from "../validadoresZod/zodHelpers.js";

const loginSchema = z.object({
    nombreUsuario: campoTextoRequerido("nombre de usuario"),
    
    contrasenia: z.string({ 
            required_error: "El campo contraseña es obligatorio",
            invalid_type_error: "La contraseña debe ser una cadena de texto" 
        }).trim()
}).strict();

export class LoginRequest {
    constructor(data) {
        const resultado = loginSchema.safeParse(data ?? {});
        if (!resultado.success) throw new BadRequestError(resultado.error.issues[0].message);
        Object.assign(this, resultado.data);
    }
}