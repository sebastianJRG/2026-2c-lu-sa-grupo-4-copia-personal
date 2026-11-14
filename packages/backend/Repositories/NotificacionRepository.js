import { NotificacionModelo } from "../Schemas/notificacion.js";
import { MongoRepositorio } from "./MongoRepositorio.js";

export class NotificacionRepository extends MongoRepositorio {

    constructor() {
        super(NotificacionModelo, [
            "colectivo",
            "personaColaboradora",
            { path: "perfil", populate: { path: "proyectoId" } },
        ]);
    }

    async buscarPorPersonaColaboradora(personaColaboradoraId) {
        return this.buscarOrdenadas({ personaColaboradora: personaColaboradoraId });
    }

    async buscarPorColectivo(colectivoId) {
        return this.buscarOrdenadas({ colectivo: colectivoId });
    }

    async buscarOrdenadas(filtro) {
        return this.modelo.find(filtro).sort({ fecha: -1 }).populate(this.populate);
    }
}
