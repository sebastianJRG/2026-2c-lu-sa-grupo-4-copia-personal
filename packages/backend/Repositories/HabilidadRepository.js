import { HabilidadModelo } from "../Schemas/habilidad.js";
import { MongoRepositorio } from "./MongoRepositorio.js";

export class HabilidadRepository extends MongoRepositorio {

    constructor() {
        super(HabilidadModelo);
    }

    async buscarPorCodigo(codigo) {
        return this.buscarUno({ codigo });
    }
}
