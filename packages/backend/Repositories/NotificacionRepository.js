import { NotificacionModelo } from "../Schemas/notificacion.js";
import { MongoRepositorio } from "./MongoRepositorio.js";

export class NotificacionRepository extends MongoRepositorio {

    constructor() {
        super(NotificacionModelo, ["colectivo", "perfil", "personaColaboradora"]);
    }

    async buscarPorPersonaColaboradora(personaColaboradoraId) {
        return this.modelo
            .find({ personaColaboradora: personaColaboradoraId })
            .sort({ fecha: -1 })
            .populate(this.populate);
    }
}
