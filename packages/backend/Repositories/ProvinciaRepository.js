import { Provincia } from "../Models/provincia.js";
import { ProvinciaModelo } from "../Schemas/provincia.js";
import { MongoRepositorio } from "./MongoRepositorio.js";

export class ProvinciaRepository extends MongoRepositorio {

    constructor() {
        super(ProvinciaModelo);
    }

    async sembrar() {
        // Provincias de ejemplo (Argentina)
        await this.sembrarSiVacio([
            new Provincia("BUENOS AIRES"),
            new Provincia("CIUDAD AUTÓNOMA DE BUENOS AIRES"),
            new Provincia("CÓRDOBA"),
            new Provincia("SANTA FE"),
            new Provincia("MENDOZA"),
            new Provincia("TUCUMÁN"),
            new Provincia("ENTRE RÍOS"),
            new Provincia("SALTA"),
            new Provincia("MISIONES"),
            new Provincia("NEUQUÉN"),
            new Provincia("RÍO NEGRO"),
            new Provincia("CHUBUT"),
        ]);
    }
}
