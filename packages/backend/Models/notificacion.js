export class Notificacion {
    constructor(colectivo, personaColaboradora, perfil, contenido) {
        this.fecha = new Date().toISOString();
        this.contenido = contenido;
        this.colectivo = colectivo;
        this.personaColaboradora = personaColaboradora;
        this.perfil = perfil;
        this.mediosExternosUtilizados = [];
    }
}
