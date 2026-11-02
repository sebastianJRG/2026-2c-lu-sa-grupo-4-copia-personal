export class Perfil {
    constructor(
        nombre,
        descripcion,
        unidadCompromiso,
        cantidadHoras,
        modalidadesColaboracion,
        habilidadesRequeridas,
        habilidadesOpcionales,
        limiteColaboraciones = null,
    ) {
        this.nombre = nombre;
        this.descripcion = descripcion;
        this.unidadCompromiso = unidadCompromiso;
        this.cantidadHoras = cantidadHoras;
        this.modalidadesColaboracion = modalidadesColaboracion;
        this.habilidadesRequeridas = habilidadesRequeridas;
        this.habilidadesOpcionales = habilidadesOpcionales;
        this.proyectoId = null;
        this.postulaciones = [];
        this.limiteColaboraciones = limiteColaboraciones;
    }

    /**
     *
     * @param {string[]} habilidades
     * @returns bool
     */
    esCompatible(habilidades) {
        return this.habilidadesRequeridas.every(habilidad =>
            habilidades.some(codigoHabilidad => codigoHabilidad === habilidad.codigo),
        );
    }

    agregarProyecto(proyecto) {
        if (proyecto.estaCerrado()) {
            throw new Error("No se puede modificar un proyecto cerrado.");
        }

        this.proyectoId = proyecto;
        return this;
    }

    agregarPostulacion(postulacion) {
        this.postulaciones.push(postulacion.id);
        return this;
    }
}
