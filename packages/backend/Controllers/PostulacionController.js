import { ActualizarPostulacionRequest } from "../Dto/actualizarPostulacionRequest.js";
import { CrearPostulacionRequest } from "../Dto/crearPostulacionRequest.js";
import { aPostulacionDetalleResponse } from "../Dto/postulacionDetalleResponse.js";
import { ForbiddenError } from "../errors/AppError.js";

export class PostulacionController {
    constructor(postulacionService) {
        this.postulacionService = postulacionService;
    }

    crearPostulacion = async (req, res, next) => {
        let postulacion;
        try {
            if (!req.usuario || !req.usuario.perfilId) {
                return next(new ForbiddenError("No se pudo identificar a la persona colaboradora autenticada"));
            }

            postulacion = new CrearPostulacionRequest(req.body ?? {});

            // La persona colaboradora se infiere del JWT, nunca del body.
            // Esto evita que un usuario autenticado postule en nombre de otro.
            postulacion.personaColaboradoraId = req.usuario.perfilId;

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
            const postulaciones = await this.postulacionService.obtenerPostulaciones({
                personaColaboradoraId: req.query.personaColaboradoraId,
            });
            res.status(200).json({ data: postulaciones.map(aPostulacionDetalleResponse) });
        } catch (error) {
            return next(error);
        }
    };

    actualizarEstadoPostulacion = async (req, res, next) => {
        try {
            const estadoPostulacion = new ActualizarPostulacionRequest(req.body ?? {});

            const estadoRecibido = await this.postulacionService.actualizarEstadoPostulacion(req.params.id, estadoPostulacion.estado, req.usuario.perfilId);

            return res.status(201).json({
                id: estadoRecibido.id,
                fechaPostulacion: estadoRecibido.fechaPostulacion,
                estado: estadoRecibido.estado,
                esAnonima: estadoRecibido.esAnonima,
                fechaBaja: estadoRecibido.fechaBaja,
                origenBaja: estadoRecibido.origenBaja,
                personaColaboradoraId: estadoRecibido.personaColaboradoraId,
                perfilId: estadoRecibido.perfilId
            });
        } catch (error) {
            return next(error);
        }
    }
}
