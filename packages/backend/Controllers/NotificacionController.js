import { CrearNotificacionRequest } from "../Dto/crearNotificacionRequest.js";
import { ObtenerNotificacionesRequest } from "../Dto/obtenerNotificacionesRequest.js";

const toResponse = (notificacion) => ({
    id: notificacion.id,
    fecha: notificacion.fecha,
    contenido: notificacion.contenido,
    colectivo: { id: notificacion.colectivo.id, nombre: notificacion.colectivo.nombre },
    personaColaboradora: {
        id: notificacion.personaColaboradora.id,
        nombreFantasia: notificacion.personaColaboradora.nombreFantasia,
        nombre: notificacion.personaColaboradora.nombre,
        apellido: notificacion.personaColaboradora.apellido,
    },
    perfil: notificacion.perfil ? {
        id: notificacion.perfil.id,
        nombre: notificacion.perfil.nombre,
        proyecto: notificacion.perfil.proyectoId?.titulo
            ? { id: notificacion.perfil.proyectoId.id, titulo: notificacion.perfil.proyectoId.titulo }
            : null,
    } : null,
    mediosExternosUtilizados: notificacion.mediosExternosUtilizados.map((medio) => ({
        tipo: medio.tipo,
        valor: medio.valor,
    })),
});

export class NotificacionController {

    constructor(notificacionService) {
        this.notificacionService = notificacionService;
    }

    enviarNotificacion = async (req, res, next) => {
        try {
            const request = new CrearNotificacionRequest(req.body ?? {});

            const notificacion = await this.notificacionService.enviar(request);

            return res.status(201).json(toResponse(notificacion));
        } catch (error) {
            return next(error)
        }
    }

    obtenerNotificaciones = async (req, res, next) => {
        try {
            const filtro = new ObtenerNotificacionesRequest(req.query ?? {});

            const notificaciones = filtro.colectivoId
                ? await this.notificacionService.obtenerEnviadas(filtro.colectivoId)
                : await this.notificacionService.obtenerRecibidas(filtro.personaColaboradoraId);

            return res.status(200).json({ data: notificaciones.map(toResponse) });
        } catch (error) {
            return next(error)
        }
    }
}
