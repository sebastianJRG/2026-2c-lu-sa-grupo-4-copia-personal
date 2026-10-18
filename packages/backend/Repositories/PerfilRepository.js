import { RepositorioEnMemoria } from "./RepositorioEnMemoria.js";

export class PerfilRepository extends RepositorioEnMemoria {

    actualizar(perfil) {
        const indice = this.elementos.findIndex(
            (elemento) => elemento.id === perfil.id
        );

        if (indice === -1) return null;

        this.elementos[indice] = perfil;
        return perfil;
    }

    eliminar(id) {
        const indice = this.elementos.findIndex(
            (elemento) => elemento.id === id
        );

        if (indice === -1) return null;

        const [perfilEliminado] = this.elementos.splice(indice, 1);
        return perfilEliminado;
    }
}
