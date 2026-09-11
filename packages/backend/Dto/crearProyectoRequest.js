import { UnidadCompromiso } from "../Models/unidadCompromiso.js";
import { ModalidadColaboracion } from "../Models/modalidadColaboracion.js";

export class CrearProyectoRequest {
    constructor({ titulo, descripcion, unidadCompromiso, cantidadHoras, modalidadesColaboracion, fechaAlta, fechaCierre, colectivoId, habilidadesRequeridasIds }) {
        if (!titulo?.trim()) throw new Error('titulo es requerido');
        if (!Object.values(UnidadCompromiso).includes(unidadCompromiso)) {
            throw new Error(`unidadCompromiso debe ser uno de: ${Object.values(UnidadCompromiso).join(', ')}`);
        }
        if (typeof cantidadHoras !== 'number' || cantidadHoras <= 0) {
            throw new Error('cantidadHoras debe ser un numero mayor a cero');
        }
        if (!Array.isArray(modalidadesColaboracion) || modalidadesColaboracion.length === 0) {
            throw new Error('modalidadesColaboracion debe tener al menos una modalidad');
        }
        modalidadesColaboracion.forEach((modalidad) => {
            if (!Object.values(ModalidadColaboracion).includes(modalidad)) {
                throw new Error(`modalidadesColaboracion debe contener valores de: ${Object.values(ModalidadColaboracion).join(', ')}`);
            }
        });
        if (typeof colectivoId !== 'number') throw new Error('colectivoId es requerido');

        const idsHabilidades = habilidadesRequeridasIds ?? [];
        if (!Array.isArray(idsHabilidades) || idsHabilidades.some((id) => typeof id !== 'number')) {
            throw new Error('habilidadesRequeridasIds debe ser una lista de numeros');
        }

        const alta = fechaAlta ? new Date(fechaAlta) : new Date();
        if (isNaN(alta.getTime())) throw new Error('fechaAlta no es una fecha valida');

        let cierre = null;
        if (fechaCierre) {
            cierre = new Date(fechaCierre);
            if (isNaN(cierre.getTime())) throw new Error('fechaCierre no es una fecha valida');
            if (cierre <= alta) throw new Error('fechaCierre debe ser posterior a fechaAlta');
        }

        this.titulo = titulo.trim();
        this.descripcion = descripcion ?? '';
        this.unidadCompromiso = unidadCompromiso;
        this.cantidadHoras = cantidadHoras;
        this.modalidadesColaboracion = modalidadesColaboracion;
        this.fechaAlta = alta;
        this.fechaCierre = cierre;
        this.colectivoId = colectivoId;
        this.habilidadesRequeridasIds = idsHabilidades;
    }
}
