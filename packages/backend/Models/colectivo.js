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

    perfilesIds() {
        return (this.proyectos || []).flatMap((proyecto) =>
            (proyecto.perfiles || []).map((perfil) => perfil._id || perfil.id || perfil),
        );
    }

    registrarNotificacionEnviada(notificacion) {
        this.notificacionesEnviadas.push(notificacion);
        return this;
    }
}