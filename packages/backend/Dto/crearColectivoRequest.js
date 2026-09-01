export class CrearColectivoRequest {
    constructor({ nombre, descripcion, tipoColectivo, pais, provincia, ciudad }) {
        if (!nombre?.trim()) throw new Error('nombre es requerido');
        if (!tipoColectivo?.trim()) throw new Error('tipoColectivo es requerido');
        if (!pais?.trim()) throw new Error('pais es requerido');
        if (!provincia?.trim()) throw new Error('provincia es requerido');
        if (!ciudad?.trim()) throw new Error('ciudad es requerido');

        this.nombre = nombre.trim();
        this.descripcion = descripcion ?? '';
        this.tipoColectivo = tipoColectivo.trim();
        this.pais = pais.trim();
        this.provincia = provincia.trim();
        this.ciudad = ciudad.trim();
    }
}
