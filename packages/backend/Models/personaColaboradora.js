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
    }

    agregarColaboracion(colaboracion) {
        this.colaboraciones.push(colaboracion);
        return this;
    }
}