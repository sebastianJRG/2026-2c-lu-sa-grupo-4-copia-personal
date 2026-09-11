export class CrearColaboracionRequest {
    constructor({ personaColaboradoraId, proyectoId }) {
        if (!personaColaboradoraId?.trim()) throw new Error('id de colaborador es requerido');
        if (!proyectoId?.trim()) throw new Error('el id del proyecto es requerido');

        //this.fechaInscripcion = new Date().toISOString();
        this.personaColaboradoraId = personaColaboradoraId.trim();
        this.proyectoId = proyectoId.trim();
    }
}