import { BadRequestError } from "../errors/AppError.js";

export class CrearColectivoRequest {
    constructor({ nombre, descripcion, tipoColectivo, pais, provincia, ciudad }) {
        if (!nombre?.trim()) throw new BadRequestError('nombre es requerido');
        if (!tipoColectivo?.trim()) throw new BadRequestError('tipoColectivo es requerido');
        if (!pais?.trim()) throw new BadRequestError('pais es requerido');
        if (!provincia?.trim()) throw new BadRequestError('provincia es requerido');
        if (!ciudad?.trim()) throw new BadRequestError('ciudad es requerido');

        this.nombre = nombre.trim();
        this.descripcion = descripcion ?? '';
        this.tipoColectivo = tipoColectivo.trim();
        this.pais = pais.trim();
        this.provincia = provincia.trim();
        this.ciudad = ciudad.trim();
    }
}
