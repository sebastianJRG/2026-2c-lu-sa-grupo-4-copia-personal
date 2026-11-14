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

    /** Como obtenerTodos, pero con el país y la provincia del colectivo poblados (para mostrar la ubicación). */
    async obtenerTodosConUbicacion() {
        return this.modelo.find().populate([
            { path: "colectivo", populate: ["pais", "provincia"] },
            { path: "perfiles", populate: ["habilidadesRequeridas", "habilidadesOpcionales"] },
        ]);
    }
}
