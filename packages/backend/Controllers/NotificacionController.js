import { CrearNotificacionRequest } from "../Dto/crearNotificacionRequest.js";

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
    perfil: notificacion.perfil ? { id: notificacion.perfil.id, nombre: notificacion.perfil.nombre } : null,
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

            const notificacion = await this.notificacionService.enviar(req.params.id, request);

            return res.status(201).json(toResponse(notificacion));
        } catch (error) {
            return next(error)
        }
    }

    obtenerNotificaciones = async (req, res, next) => {
        try {
            const notificaciones = await this.notificacionService.obtenerRecibidas(req.params.id);

            return res.status(200).json({ data: notificaciones.map(toResponse) });
        } catch (error) {
            return next(error)
        }
    }
}
