import { ConflictError } from "../errors/AppError.js";
import { EstadoPostulacion } from "./estadoPostulacion.js";
import { OrigenBaja } from "./origenBaja.js";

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

    darDeBaja(origenBaja) {
        const estadosPermitidos = origenBaja === OrigenBaja.COLECTIVO
            ? [EstadoPostulacion.ACEPTADA]
            : [EstadoPostulacion.PENDIENTE, EstadoPostulacion.ACEPTADA];

        if (!estadosPermitidos.includes(this.estado)) throw new ConflictError(
            `No se puede dar de baja una postulación ${this.estado} con origen ${origenBaja}`);

        this.estado = EstadoPostulacion.BAJA;
        this.origenBaja = origenBaja;
        this.fechaBaja = new Date();
        return this;
    }
}