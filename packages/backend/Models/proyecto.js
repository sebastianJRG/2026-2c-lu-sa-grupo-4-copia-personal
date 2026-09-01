import {EstadoProyecto} from "./estadoProyecto.js"

export class Proyecto {
    constructor(titulo, descripcion, unidadCompromiso, cantidadHoras, modalidadesColaboracion, fechaAlta, fechaCierre, colectivo, habilidadesRequeridas) {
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
}