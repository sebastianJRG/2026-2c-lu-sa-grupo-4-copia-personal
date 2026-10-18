export class Colectivo {
    constructor(nombre, descripcion, tipoColectivo, pais, provincia, ciudad) {
        this.nombre = nombre;
        this.descripcion = descripcion;
        this.tipoColectivo = tipoColectivo;
        this.pais = pais;
        this.provincia = provincia;
        this.ciudad = ciudad;
        this.proyectos = [];
        this.notificacionesEnviadas = [];
    }

    registrarNotificacionEnviada(notificacion) {
        this.notificacionesEnviadas.push(notificacion);
        return this;
    }
}