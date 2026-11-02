import { ActualizarPostulacionRequest } from "../Dto/actualizarPostulacionRequest.js";
import { CrearPostulacionRequest } from "../Dto/crearPostulacionRequest.js";

export class PostulacionController {
    constructor(postulacionService) {
        this.postulacionService = postulacionService;
    }

    crearPostulacion = async (req, res, next) => {
        let postulacion;
        try {
            postulacion = new CrearPostulacionRequest(req.body ?? {});

            const postulacionCreada = await this.postulacionService.crear(postulacion);

            return res.status(201).json({
                id: postulacionCreada.id,
                fechaPostulacion: postulacionCreada.fechaPostulacion,
                estado: postulacionCreada.estado,
                esAnonima: postulacionCreada.esAnonima,
                personaColaboradoraId: postulacionCreada.personaColaboradoraId,
                perfilId: postulacionCreada.perfilId
            });
        } catch (error) {
            return next(error);
        }
    };

    obtenerPostulaciones = async (req, res, next) => {
        try {
            res.status(200).json({
                data: await this.postulacionService.obtenerPostulaciones(),
            });
        } catch (error) {
            return next(error);
        }
    };

    actualizarEstadoPostulacion = async (req, res, next) => {
        try {
            const estadoPostulacion = new ActualizarPostulacionRequest(req.body ?? {});

            const estadoRecibido = await this.postulacionService.actualizarEstadoPostulacion(req.params.id, estadoPostulacion.estado);

            return res.status(201).json({
                id: estadoRecibido.id,
                fechaPostulacion: estadoRecibido.fechaPostulacion,
                estado: estadoRecibido.estado,
                esAnonima: estadoRecibido.esAnonima,
                personaColaboradoraId: estadoRecibido.personaColaboradoraId,
                perfilId: estadoRecibido.perfilId
            });
        } catch (error) {
            return next(error);
        }
    }
}
