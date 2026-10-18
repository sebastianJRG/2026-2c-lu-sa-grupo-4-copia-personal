import { NotFoundError, UnprocessableEntityError } from "../errors/AppError.js";
import { Notificacion } from "../Models/notificacion.js";

export class NotificacionService {

    constructor(notificacionRepository, personaColaboradoraRepository, colectivoRepository, perfilRepository) {
        this.notificacionRepository = notificacionRepository;
        this.personaColaboradoraRepository = personaColaboradoraRepository;
        this.colectivoRepository = colectivoRepository;
        this.perfilRepository = perfilRepository;
    }

    enviar(personaColaboradoraId, request) {
        const personaColaboradora = this.buscarPersonaColaboradora(personaColaboradoraId);

        const colectivo = this.colectivoRepository.buscarPorId(request.colectivoId);
        if (!colectivo) throw new NotFoundError(`no existe el colectivo con id ${request.colectivoId}`);

        let perfil = null;
        if (request.perfilId !== undefined) {
            perfil = this.perfilRepository.buscarPorId(request.perfilId);
            if (!perfil) throw new NotFoundError(`no existe el perfil con id ${request.perfilId}`);
        }

        if (!personaColaboradora.puedeSerContactada()) {
            throw new UnprocessableEntityError(`la persona colaboradora con id ${personaColaboradoraId} no acepta ser contactada por mensajeria interna`);
        }

        const notificacion = this.notificacionRepository.crear(
            new Notificacion(colectivo, personaColaboradora, perfil, request.contenido)
        );

        colectivo.registrarNotificacionEnviada(notificacion);
        personaColaboradora.recibirNotificacion(notificacion);

        return notificacion;
    }

    obtenerRecibidas(personaColaboradoraId) {
        return this.buscarPersonaColaboradora(personaColaboradoraId).notificacionesRecibidas;
    }

    buscarPersonaColaboradora(personaColaboradoraId) {
        const personaColaboradora = this.personaColaboradoraRepository.buscarPorId(Number(personaColaboradoraId));
        if (!personaColaboradora) throw new NotFoundError(`no existe la persona colaboradora con id ${personaColaboradoraId}`);
        return personaColaboradora;
    }
}
