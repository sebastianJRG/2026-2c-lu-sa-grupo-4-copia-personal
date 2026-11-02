import { EstadoPostulacion } from "./estadoPostulacion.js";

export class Postulacion {
    constructor(esAnonima, personaColaboradoraId, perfilId) {
        this.fechaPostulacion = new Date().toISOString();
        this.fechaRevision = null;
        this.estado = EstadoPostulacion.PENDIENTE;
        this.esAnonima = esAnonima;
        this.fechaBaja = null;
        this.origenBaja = null;
        this.personaColaboradoraId = personaColaboradoraId;
        this.perfilId = perfilId;
    }

    
}