export function aColectivoResponse(colectivo) {
    return {
        id: colectivo.id,
        nombre: colectivo.nombre,
        descripcion: colectivo.descripcion ?? "",
        tipoColectivo: colectivo.tipoColectivo?.nombre ?? null,
        pais: colectivo.pais?.nombre ?? null,
        provincia: colectivo.provincia?.nombre ?? null,
        ciudad: colectivo.ciudad ?? null,
    };
}
