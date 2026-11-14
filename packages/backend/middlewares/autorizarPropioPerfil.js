import { ForbiddenError } from "../errors/AppError.js"

/**
 * Verifica que el :id de la ruta sea el mismo perfil que trae el token del
 * usuario autenticado. autorizarRoles solo valida que el usuario tenga el rol
 * correcto (ej. COLECTIVO), no que sea ESE colectivo en particular: sin este
 * chequeo, cualquier colectivo logueado podria editar los datos de otro.
 */
export function autorizarPropioPerfil(req, res, next) {
    if (!req.usuario) {
        return next(new ForbiddenError("No se pudo verificar la identidad del usuario"))
    }

    if (String(req.usuario.perfilId) !== String(req.params.id)) {
        return next(new ForbiddenError("No podes modificar el perfil de otro colectivo o persona colaboradora"))
    }

    return next()
}
