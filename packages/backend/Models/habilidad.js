export class Habilidad {
    constructor(titulo, codigo, descripcion) {
        this.titulo = titulo;
        this.codigo = codigo;
        this.descripcion = descripcion;
    }

    static normalizarCodigo(titulo) {
        return titulo
            .normalize("NFD")
            .replace(/[̀-ͯ]/g, "")
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "_")
            .replace(/^_+|_+$/g, "");
    }

    static desdeTitulo(titulo, descripcion) {
        return new Habilidad(titulo, Habilidad.normalizarCodigo(titulo), descripcion);
    }
}
