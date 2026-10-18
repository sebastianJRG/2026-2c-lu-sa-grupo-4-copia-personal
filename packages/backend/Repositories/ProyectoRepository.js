import { ProyectoModelo } from "../Schemas/proyecto.js";
import { MongoRepositorio } from "./MongoRepositorio.js";

export class ProyectoRepository extends MongoRepositorio {

    constructor() {
        super(ProyectoModelo, [
            "colectivo",
            "hitos",
            { path: "perfiles", populate: ["habilidadesRequeridas", "habilidadesOpcionales"] },
        ]);
    }
}
