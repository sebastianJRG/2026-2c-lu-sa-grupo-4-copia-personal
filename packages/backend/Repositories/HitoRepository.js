import { RepositorioEnMemoria } from "./RepositorioEnMemoria.js";

export class HitoRepository extends RepositorioEnMemoria {

    // TEMPORALMENTE HASTA TENER LO DE MONGODB
    actualizar(hito) {
        const indice = this.elementos.findIndex(
            (elemento) => elemento.id === hito.id
        );

        if (indice === -1) return null;

        this.elementos[indice] = hito;
        return hito;
    }

    eliminar(id) {
        const indice = this.elementos.findIndex(
            (elemento) => elemento.id === id
        );

        if (indice === -1) return null;

        const [hitoEliminado] = this.elementos.splice(indice, 1);
        return hitoEliminado;
    }
}