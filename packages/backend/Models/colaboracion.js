export class Colaboracion {
    constructor(personaColaboradoraId, proyectoId) {
        this.fechaInscripcion = new Date().toISOString();
        this.personaColaboradoraId = personaColaboradoraId;
        this.proyectoId = proyectoId;
    }
}