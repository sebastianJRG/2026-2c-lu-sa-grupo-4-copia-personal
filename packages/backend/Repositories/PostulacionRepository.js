import { isValidObjectId } from "mongoose";
import { PostulacionModelo } from "../Schemas/postulacion.js";
import { MongoRepositorio } from "./MongoRepositorio.js";

const POPULATE_DETALLE = { path: "perfilId", populate: { path: "proyectoId" } };

export class PostulacionRepository extends MongoRepositorio {

    constructor() {
        super(PostulacionModelo);
    }

    /**
     * Devuelve las postulaciones con su perfil y el proyecto del perfil poblados.
     * @param {{ personaColaboradoraId?: string }} filtros
     */
    async buscarConDetalle({ personaColaboradoraId } = {}) {
        const filtro = {};
        if (personaColaboradoraId !== undefined) {
            if (!isValidObjectId(personaColaboradoraId)) return [];
            filtro.personaColaboradoraId = personaColaboradoraId;
        }
        return this.modelo.find(filtro).populate(POPULATE_DETALLE);
    }
}
