import {EstadoProyecto} from "./estadoProyecto.js"

export class Proyecto {
    constructor(
        titulo, 
        descripcion, 
        unidadCompromiso, 
        cantidadHoras, 
        modalidadesColaboracion, 
        fechaAlta, 
        fechaCierre, 
        colectivo, 
        habilidadesRequeridas
    ) {
        this.titulo = titulo;
        this.descripcion = descripcion;
        this.unidadCompromiso = unidadCompromiso;
        this.cantidadHoras = cantidadHoras;
        this.modalidadesColaboracion = modalidadesColaboracion;
        this.estado = EstadoProyecto.PUBLICADO;
        this.fechaAlta = fechaAlta;
        this.fechaCierre = fechaCierre;
        this.colectivo = colectivo;
        this.habilidadesRequeridas = habilidadesRequeridas;
        this.colaboraciones = [];
    }

    agregarColaboracion(colaboracion) {
        if (this.estaCerrado()) {
            throw new Error("No se puede agregar colaborador a un proyecto cerrado.");
        }

        this.colaboraciones.push(colaboracion);
        return this;
    }

    estaCerrado() {
        return this.estado === EstadoProyecto.CERRADO;
    }

    cerrar() {
        if (this.estaCerrado()) {
            throw new Error("El proyecto ya esta cerrado.");
        }

        this.estado = EstadoProyecto.CERRADO;
        this.fechaCierre = new Date;

        return this;
    }

}