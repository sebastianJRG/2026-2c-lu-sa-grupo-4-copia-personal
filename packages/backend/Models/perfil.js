export class Perfil {
    constructor(nombre, 
        descripcion, 
        unidadCompromiso, 
        cantidadHoras,
        modalidadesColaboracion, 
        habilidadesRequeridas, 
        habilidadesOpcionales, 
    ) {
        this.nombre = nombre;
        this.descripcion = descripcion;
        this.unidadCompromiso = unidadCompromiso;
        this.cantidadHoras = cantidadHoras;
        this.modalidadesColaboracion = modalidadesColaboracion;
        this.habilidadesRequeridas = habilidadesRequeridas;
        this.habilidadesOpcionales = habilidadesOpcionales;
        this.proyecto;
    }

    /**
     * 
     * @param {string[]} habilidades 
     * @returns bool
     */
    esCompatible(habilidades) {
        console.log('habilidades: ', habilidades);
        console.log('habilidadesRequeridas: ', this.habilidadesRequeridas.map(habilidad=> habilidad.codigo));

        return this.habilidadesRequeridas.every(habilidad =>
            habilidades.some(codigoHabilidad => codigoHabilidad === habilidad.codigo)
        )
    }
}