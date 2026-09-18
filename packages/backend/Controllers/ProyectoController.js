import { CrearProyectoRequest } from "../Dto/crearProyectoRequest.js";
import { AppError } from "../errors/AppError.js";

export class ProyectoController {

    constructor(proyectoService) {
        this.proyectoService = proyectoService;
    }

    crearProyecto = (req, res, next) => {
        console.log("BODY RECIBIDO:", req.body);

        let proyecto;
        try {
            proyecto = new CrearProyectoRequest(req.body ?? {});

            const proyectoCreado = this.proyectoService.crear(proyecto);

            return res.status(201).json({
                id: proyectoCreado.id,
                titulo: proyectoCreado.titulo,
                descripcion: proyectoCreado.descripcion,
                unidadCompromiso: proyectoCreado.unidadCompromiso,
                cantidadHoras: proyectoCreado.cantidadHoras,
                modalidadesColaboracion: proyectoCreado.modalidadesColaboracion,
                estado: proyectoCreado.estado,
                fechaAlta: proyectoCreado.fechaAlta,
                fechaCierre: proyectoCreado.fechaCierre,
                colectivo: { id: proyectoCreado.colectivo.id, nombre: proyectoCreado.colectivo.nombre },
                habilidadesRequeridas: proyectoCreado.habilidadesRequeridas.map((habilidad) => ({
                    id: habilidad.id,
                    titulo: habilidad.titulo,
                    codigo: habilidad.codigo,
                })),
            });
        } catch (error) {
            return next(error)
        }
    }

    obtenerProyectos = (req, res, next) => {
        try {
            const proyectos = this.proyectoService.obtenerProyectos();

            const data = proyectos.map((proyecto) => ({
                id: proyecto.id,
                titulo: proyecto.titulo,
                descripcion: proyecto.descripcion,
                unidadCompromiso: proyecto.unidadCompromiso,
                cantidadHoras: proyecto.cantidadHoras,
                modalidadesColaboracion: proyecto.modalidadesColaboracion,
                estado: proyecto.estado,
                fechaAlta: proyecto.fechaAlta,
                fechaCierre: proyecto.fechaCierre,
                colectivo: { 
                    id: proyecto.colectivo.id, 
                    nombre: proyecto.colectivo.nombre 
                },
                habilidadesRequeridas: proyecto.habilidadesRequeridas.map((habilidad) => ({
                    id: habilidad.id,
                    titulo: habilidad.titulo,
                    codigo: habilidad.codigo,
                })),
            }));

            return res.status(200).json({ data });
        } catch (error) {
            return next(error)
        }
    }

    cerrarProyecto = (req, res, next) => {
        try {
            const proyectoCerrado = this.proyectoService.cerrar(req.params.id);

            return res.status(200).json({
                id: proyectoCerrado.id,
                titulo: proyectoCerrado.titulo,
                estado: proyectoCerrado.estado,
                fechaCierre: proyectoCerrado.fechaCierre
            });
        } catch (error) {
            return next(error)
        }
    }

}
