import { ColectivoModelo } from "../Schemas/colectivo.js";
import { MongoRepositorio } from "./MongoRepositorio.js";

export class ColectivoRepository extends MongoRepositorio {

    constructor() {
        super(ColectivoModelo, ["tipoColectivo", "pais", "provincia", "proyectos"]);
    }
}
