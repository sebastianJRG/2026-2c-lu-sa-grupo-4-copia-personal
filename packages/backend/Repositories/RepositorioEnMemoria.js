export class RepositorioEnMemoria {

    constructor() {
        this.elementos = [];
        this.proximoId = 1;
    }

    async crear(elemento) {
        elemento.id = String(this.proximoId++);
        this.elementos.push(elemento);
        return elemento;
    }

    async buscarPorId(id) {
        return this.elementos.find((elemento) => elemento.id === id) ?? null;
    }

    async obtenerTodos() {
        return this.elementos;
    }

    async buscarUno(filtro) {
        return this.elementos.find((elemento) =>
            Object.entries(filtro).every(([campo, valor]) => elemento[campo] === valor)
        ) ?? null;
    }

    async actualizar(elemento) {
        const indice = this.elementos.findIndex((e) => e.id === elemento.id);
        if (indice === -1) return null;
        this.elementos[indice] = elemento;
        return elemento;
    }

    async eliminar(id) {
        const indice = this.elementos.findIndex((elemento) => elemento.id === id);
        if (indice === -1) return null;
        const [eliminado] = this.elementos.splice(indice, 1);
        return eliminado;
    }

    async sembrarSiVacio(elementos) {
        if (this.elementos.length > 0) return;
        for (const elemento of elementos) await this.crear(elemento);
    }
}
