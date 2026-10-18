import { HitoModelo } from "../Schemas/hito.js";
import { MongoRepositorio } from "./MongoRepositorio.js";

export class HitoRepository extends MongoRepositorio {

    constructor() {
        super(HitoModelo, ["proyecto"]);
    }
}
