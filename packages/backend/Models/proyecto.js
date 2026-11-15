import { EstadoProyecto } from "./estadoProyecto.js";

export class Proyecto {
    constructor(
        titulo,
        descripcion,
        fechaAlta,
        fechaCierre,
        colectivo,
        perfiles,
        busquedaAbierta,
        busquedaAbiertaHasta = null,
        urlRepositorio = null,
        urlProduccion = null,
    ) {
        this.titulo = titulo;
        this.descripcion = descripcion;
        this.estado = EstadoProyecto.PUBLICADO;
        this.fechaAlta = fechaAlta;
        this.fechaCierre = fechaCierre;
        this.colectivo = colectivo;
        this.perfiles = perfiles;
        this.colaboraciones = [];
        this.hitos = [];
        this.busquedaAbierta = busquedaAbierta;
        this.busquedaAbiertaHasta = busquedaAbiertaHasta;
        this.urlRepositorio = urlRepositorio;
        this.urlProduccion = urlProduccion;
    }

    agregarColaboracion(colaboracion) {
        if (this.estaCerrado()) {
            throw new Error("No se puede agregar colaborador a un proyecto cerrado.");
        }

        this.colaboraciones.push(colaboracion);
        return this;
    }

    agregarHito(hito) {
        this.hitos.push(hito);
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
        this.fechaCierre = new Date();
        this.busquedaAbierta = false;

        return this;
    }

    perfilesCompatiblesCon(personaColaboradora) {
        return this.perfiles.filter(perfil => personaColaboradora.cumplePerfil(perfil));
    }

    esCompatibleCon(personaColaboradora) {
        return !this.estaCerrado() && this.perfilesCompatiblesCon(personaColaboradora).length > 0;
    }
}
