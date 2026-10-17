import { TipoColectivo } from "../Models/tipoColectivo.js";
import { TipoColectivoModelo } from "../Schemas/tipoColectivo.js";
import { MongoRepositorio } from "./MongoRepositorio.js";

export class TipoColectivoRepository extends MongoRepositorio {

    constructor() {
        super(TipoColectivoModelo);
    }

    async sembrar() {
        //Tipos de colectivo de ejemplo
        await this.sembrarSiVacio([
            new TipoColectivo("ONG"),
            new TipoColectivo("COOPERATIVA"),
            new TipoColectivo("ASOCIACION CIVIL"),
            new TipoColectivo("FUNDACION"),
            new TipoColectivo("CENTRO CULTURAL"),
            new TipoColectivo("AGRUPACION ESTUDIANTIL"),
            new TipoColectivo("SINDICATO"),
            new TipoColectivo("GREMIO"),
        ]);
    }
}
