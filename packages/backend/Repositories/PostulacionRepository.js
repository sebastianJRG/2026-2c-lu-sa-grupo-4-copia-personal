import { isValidObjectId } from "mongoose";
import { PostulacionModelo } from "../Schemas/postulacion.js";
import { MongoRepositorio } from "./MongoRepositorio.js";

const POPULATE_DETALLE = [
    { path: "perfilId", populate: { path: "proyectoId" } },
    { path: "personaColaboradoraId", populate: { path: "habilidades" } },
];

export class PostulacionRepository extends MongoRepositorio {

    constructor() {
        super(PostulacionModelo);
    }

    /**
     * Devuelve las postulaciones con su perfil (y proyecto) y su persona (y habilidades) poblados.
     * @param {{ personaColaboradoraId?: string, perfilesIds?: Array }} filtros
     */
    async buscarConDetalle({ personaColaboradoraId, perfilesIds } = {}) {
        const filtro = {};
        if (personaColaboradoraId !== undefined) {
            if (!isValidObjectId(personaColaboradoraId)) return [];
            filtro.personaColaboradoraId = personaColaboradoraId;
        }
        if (perfilesIds !== undefined) {
            filtro.perfilId = { $in: perfilesIds };
        }
        return this.modelo.find(filtro).populate(POPULATE_DETALLE);
    }
}
