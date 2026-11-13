import { BadRequestError } from "../errors/AppError.js";
import { z } from "zod";
import { campoTextoRequerido } from "../validadoresZod/zodHelpers.js";
import { ROLES } from "../Models/rol.js";

const MONGO_ID_REGEX = /^[0-9a-fA-F]{24}$/;

const crearUsuarioSchema = z.object({
    nombreUsuario: campoTextoRequerido("nombre de usuario")
        .min(4, "El nombre de usuario debe tener al menos 4 caracteres")
        .max(30, "El nombre de usuario no puede exceder los 30 caracteres"),
    
    contrasenia: z.string({ 
            required_error: "El campo contraseña es obligatorio",
            invalid_type_error: "La contraseña debe ser una cadena de texto" 
        })
        .trim()
        .min(8, "La contraseña debe tener al menos 8 caracteres")
        .max(64, "La contraseña no puede exceder los 64 caracteres por seguridad")
        .regex(/[A-Z]/, "La contraseña debe contener al menos una letra mayúscula")
        .regex(/[a-z]/, "La contraseña debe contener al menos una letra minúscula")
        .regex(/[0-9]/, "La contraseña debe contener al menos un número")
        .regex(/[\W_]/, "La contraseña debe contener al menos un carácter especial (ej. @, #, $, !, _, etc.)"),
    
    rol: z.enum([ROLES.COLECTIVO, ROLES.PERSONA_COLABORADORA], {
        errorMap: () => ({ message: "El rol proporcionado es inválido" })
    }),
    
    perfilId: z.string().regex(MONGO_ID_REGEX, "El ID de perfil proporcionado tiene un formato inválido")
}).strict();

export class CrearUsuarioRequest {
    constructor(data) {
        const resultado = crearUsuarioSchema.safeParse(data ?? {});
        if (!resultado.success) throw new BadRequestError(resultado.error.issues[0].message);
        Object.assign(this, resultado.data);
    }
}