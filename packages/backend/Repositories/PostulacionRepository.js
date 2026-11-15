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

    /**
     * Devuelve la primera postulación de la persona en alguno de esos perfiles
     * cuyo estado esté entre los indicados, o null si no hay ninguna.
     */
    async buscarDePersonaEnPerfiles(personaColaboradoraId, perfilesIds, estados) {
        if (!isValidObjectId(personaColaboradoraId)) return null;
        return this.modelo.findOne({
            personaColaboradoraId,
            perfilId: { $in: perfilesIds },
            estado: { $in: estados },
        });
    }
}
