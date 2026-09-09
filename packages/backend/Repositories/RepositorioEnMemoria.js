export class RepositorioEnMemoria {

    constructor() {
        this.elementos = [];
        this.proximoId = 1;
    }

    crear(elemento) {
        elemento.id = this.proximoId++;
        this.elementos.push(elemento);
        return elemento;
    }

    buscarPorId(id) {
        return this.elementos.find((elemento) => elemento.id === id) ?? null;
    }

    obtenerTodos() {
        return this.elementos;
    }
}
