export class CrearHabilidadRequest {
    constructor({ titulo, codigo, descripcion }) {
        if (!titulo?.trim()) throw new Error('titulo es requerido');
        if (!codigo?.trim()) throw new Error('codigo es requerido');

        this.titulo = titulo.trim();
        this.codigo = codigo.trim();
        this.descripcion = descripcion ?? '';
    }
}
