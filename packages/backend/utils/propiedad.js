import { ForbiddenError } from "../errors/AppError.js";

export function idDeReferencia(referencia) {
    if (!referencia) return null;
    if (typeof referencia === "object") return String(referencia._id ?? referencia.id ?? "");
    return String(referencia);
}

export function verificarProyectoPropio(proyecto, colectivoId) {
    const duenio = idDeReferencia(proyecto.colectivo);

    if (!colectivoId || !duenio || duenio !== String(colectivoId)) {
        throw new ForbiddenError("Solo podés modificar proyectos de tu propio colectivo");
    }
}

export function verificarPerfilPropio(perfil, colectivoId, proyecto = null) {
    const duenio = idDeReferencia(perfil.colectivo) ?? idDeReferencia(proyecto?.colectivo);

    if (!colectivoId || !duenio || duenio !== String(colectivoId)) {
        throw new ForbiddenError("Solo podés modificar perfiles de tu propio colectivo");
    }
}
