import { ForbiddenError } from "../errors/AppError.js";

function idDelPerfil(perfilId) {
    if (!perfilId) return null;
    if (typeof perfilId === "object") return String(perfilId.id ?? perfilId._id ?? "");
    return String(perfilId);
}

export function autorizarPropietario(obtenerId) {
    return (req, res, next) => {
        if (!req.usuario) {
            return next(new ForbiddenError("No se pudo verificar la identidad del usuario"));
        }

        const propio = idDelPerfil(req.usuario.perfilId);
        const pedido = obtenerId(req);

        if (!propio || !pedido || String(pedido) !== propio) {
            return next(new ForbiddenError("Solo podés acceder a los datos de tu propio perfil"));
        }

        return next();
    };
}
