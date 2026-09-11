export class PersonaColaboradora {
    constructor(nombreFantasia, nombre, apellido, pronombres, presentacion, cuentas, habilidades) {
        this.nombreFantasia = nombreFantasia;
        this.nombre = nombre;
        this.apellido = apellido;
        this.pronombres = pronombres;
        this.presentacion = presentacion;
        this.cuentas = cuentas;
        this.habilidades = habilidades;
        this.colaboraciones = [];
    }

    agregarColaboracion(colaboracion) {
        this.colaboraciones.push(colaboracion);
        return this;
    }
}