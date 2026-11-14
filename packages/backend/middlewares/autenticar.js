import { AppError, UnauthorizedError } from "../errors/AppError.js"
import { verificarToken } from "../utils/jwt.js"

const ESQUEMA_ESPERADO = "bearer"

/**
 * Extrae el token del encabezado Authorization.
 * Lanza UnauthorizedError si falta el encabezado o si el formato no es "Bearer <token>".
 */
function extraerToken(encabezado) {
    if (!encabezado) {
        throw new UnauthorizedError("Falta el encabezado Authorization")
    }

    const partes = encabezado.trim().split(/\s+/)

    if (partes.length !== 2 || partes[0].toLowerCase() !== ESQUEMA_ESPERADO) {
        throw new UnauthorizedError("El encabezado Authorization debe tener el formato 'Bearer <token>'")
    }

    return partes[1]
}

/**
 * Traduce los errores de jsonwebtoken a errores del dominio de la app.
 * Se compara por nombre para no acoplar este middleware a la libreria.
 * Cualquier otro error (por ejemplo, el secreto sin configurar) se propaga tal cual
 * para que errorHandler lo resuelva como 500: es una falla del servidor, no del cliente.
 */
function traducirError(error) {
    if (error instanceof AppError) {
        return error
    }

    if (error.name === "TokenExpiredError") {
        return new UnauthorizedError("El token expiro, volve a iniciar sesion")
    }

    if (error.name === "JsonWebTokenError") {
        return new UnauthorizedError("Token invalido")
    }

    if (error.name === "NotBeforeError") {
        return new UnauthorizedError("El token todavia no es valido")
    }

    return error
}

/**
 * Verifica el access token y deja la identidad del usuario en req.usuario.
 * Es stateless: la identidad sale del payload del JWT, no se consulta la base de datos.
 */
export function autenticar(req, res, next) {
    try {
        const token = extraerToken(req.get("authorization"))
        const payload = verificarToken(token, process.env.JWT_ACCESS_SECRET)

        if (typeof payload !== "object" || !payload.id || !payload.rol) {
            throw new UnauthorizedError("Token invalido")
        }

        req.usuario = {
            id: payload.id,
            rol: payload.rol,
            perfilId: payload.perfilId ?? null,
        }

        return next()
    } catch (error) {
        return next(traducirError(error))
    }
}
