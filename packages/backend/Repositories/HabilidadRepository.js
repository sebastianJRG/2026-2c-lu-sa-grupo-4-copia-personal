import { RepositorioEnMemoria } from "./RepositorioEnMemoria.js";

export class HabilidadRepository extends RepositorioEnMemoria {

    buscarPorCodigo(codigo) {
        return this.elementos.find((habilidad) => habilidad.codigo === codigo) ?? null;
    }
}
