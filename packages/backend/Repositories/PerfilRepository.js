import { PerfilModelo } from "../Schemas/perfil.js";
import { MongoRepositorio } from "./MongoRepositorio.js";

export class PerfilRepository extends MongoRepositorio {

    constructor() {
        super(PerfilModelo, ["habilidadesRequeridas", "habilidadesOpcionales"]);
    }
}
