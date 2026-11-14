import { ForbiddenError } from "../errors/AppError.js";

export function autorizarRoles(...rolesPermitidos) {
    return (req, res, next) => {
        // Si alguien olvidó poner 'autenticar' antes en la ruta, falla de forma segura
        if (!req.usuario) {
            return next(new ForbiddenError("No se pudo verificar la identidad del usuario"));
        }

        if (!rolesPermitidos.includes(req.usuario.rol)) {
            return next(new ForbiddenError("No tienes permisos para realizar esta acción"));
        }

        return next();
    };
}