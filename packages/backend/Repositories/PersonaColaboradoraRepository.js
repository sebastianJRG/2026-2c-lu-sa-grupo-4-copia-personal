import { PersonaColaboradoraModelo } from "../Schemas/personaColaboradora.js";
import { MongoRepositorio } from "./MongoRepositorio.js";

export class PersonaColaboradoraRepository extends MongoRepositorio {

    constructor() {
        super(PersonaColaboradoraModelo, ["habilidades"]);
    }
}
