import { Pais } from "../Models/pais.js";
import { PaisModelo } from "../Schemas/pais.js";
import { MongoRepositorio } from "./MongoRepositorio.js";

export class PaisRepository extends MongoRepositorio {

    constructor() {
        super(PaisModelo);
    }

    async sembrar() {
        // Países de ejemplo
        await this.sembrarSiVacio([
            new Pais("ARGENTINA"),
            new Pais("BRASIL"),
            new Pais("URUGUAY"),
            new Pais("CHILE"),
            new Pais("PARAGUAY"),
            new Pais("BOLIVIA"),
            new Pais("PERU"),
            new Pais("COLOMBIA"),
            new Pais("MEXICO"),
            new Pais("ESPAÑA"),
        ]);
    }
}
