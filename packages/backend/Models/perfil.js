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
}