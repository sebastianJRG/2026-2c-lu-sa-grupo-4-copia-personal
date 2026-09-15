import { BadRequestError } from "../errors/AppError.js";

export class CrearColaboracionRequest {
    constructor({ personaColaboradoraId, proyectoId }) {
        if (!personaColaboradoraId?.trim()) throw new BadRequestError('id de colaborador es requerido');
        if (!proyectoId?.trim()) throw new BadRequestError('el id del proyecto es requerido');

        this.personaColaboradoraId = personaColaboradoraId.trim();
        this.proyectoId = proyectoId.trim();
    }
}