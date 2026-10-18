export class PersonaColaboradora {
    constructor(nombreFantasia, nombre, apellido, pronombres, presentacion, cuentas, habilidades, mediosContacto, aceptaMensajeriaInterna) {
        this.nombreFantasia = nombreFantasia;
        this.nombre = nombre;
        this.apellido = apellido;
        this.pronombres = pronombres;
        this.presentacion = presentacion;
        this.cuentas = cuentas;
        this.habilidades = habilidades;
        this.mediosContacto = mediosContacto;
        this.aceptaMensajeriaInterna = aceptaMensajeriaInterna;
        this.colaboraciones = [];
        this.notificacionesRecibidas = [];
    }

    agregarColaboracion(colaboracion) {
        this.colaboraciones.push(colaboracion);
        return this;
    }

    tieneHabilidad(habilidad) {
        return this.habilidades.some((propia) => propia.codigo === habilidad.codigo);
    }

    cumplePerfil(perfil) {
        return perfil.habilidadesRequeridas.every((habilidad) => this.tieneHabilidad(habilidad));
    }

    puedeSerContactada() {
        return this.aceptaMensajeriaInterna === true;
    }

    recibirNotificacion(notificacion) {
        this.notificacionesRecibidas.push(notificacion);
        return this;
    }
}