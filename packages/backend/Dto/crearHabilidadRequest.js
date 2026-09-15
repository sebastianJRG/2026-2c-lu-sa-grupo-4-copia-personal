import { BadRequestError } from "../errors/AppError.js";

export class CrearHabilidadRequest {
    constructor({ titulo, codigo, descripcion }) {
        if (!titulo?.trim()) throw new BadRequestError('titulo es requerido');
        if (!codigo?.trim()) throw new BadRequestError('codigo es requerido');

        this.titulo = titulo.trim();
        this.codigo = codigo.trim();
        this.descripcion = descripcion ?? '';
    }
}
