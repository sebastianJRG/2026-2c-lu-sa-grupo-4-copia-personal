import { PostulacionModelo } from "../Schemas/postulacion.js";
import { MongoRepositorio } from "./MongoRepositorio.js";

export class PostulacionRepository extends MongoRepositorio {

    constructor() {
        super(PostulacionModelo);
    }
}
