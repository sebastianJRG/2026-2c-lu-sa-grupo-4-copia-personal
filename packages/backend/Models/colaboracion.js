export class Colaboracion {
    constructor(personaColaboradoraId, proyectoId, anonimidad) {
        this.fechaInscripcion = new Date().toISOString();
        this.personaColaboradoraId = personaColaboradoraId;
        this.proyectoId = proyectoId;
        this.anonimidad = anonimidad;
    }
}