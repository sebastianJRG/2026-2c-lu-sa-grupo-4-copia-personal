import { ColaboracionModelo } from "../Schemas/colaboracion.js";
import { MongoRepositorio } from "./MongoRepositorio.js";

export class ColaboracionRepository extends MongoRepositorio {

    constructor() {
        super(ColaboracionModelo);
    }
}
