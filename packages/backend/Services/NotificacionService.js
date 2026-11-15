import { NotFoundError, UnprocessableEntityError } from "../errors/AppError.js";
import { Notificacion } from "../Models/notificacion.js";
import { enviarExternos } from "./NotificadorExternos.js";

export class NotificacionService {

    constructor(notificacionRepository, personaColaboradoraRepository, colectivoRepository, perfilRepository) {
        this.notificacionRepository = notificacionRepository;
        this.personaColaboradoraRepository = personaColaboradoraRepository;
        this.colectivoRepository = colectivoRepository;
        this.perfilRepository = perfilRepository;
    }

    async enviar(request) {
        const personaColaboradora = await this.buscarPersonaColaboradora(request.personaColaboradoraId);

        const colectivo = await this.colectivoRepository.buscarPorId(request.colectivoId);
        if (!colectivo) throw new NotFoundError(`no existe el colectivo con id ${request.colectivoId}`);

        let perfil = null;
        if (request.perfilId !== undefined) {
            perfil = await this.perfilRepository.buscarPorId(request.perfilId);
            if (!perfil) throw new NotFoundError(`no existe el perfil con id ${request.perfilId}`);
        }

        if (!personaColaboradora.puedeSerContactada()) {
            throw new UnprocessableEntityError(`la persona colaboradora con id ${request.personaColaboradoraId} no acepta ser contactada por mensajeria interna`);
        }

        const notificacion = await this.notificacionRepository.crear(
            new Notificacion(colectivo, personaColaboradora, perfil, request.contenido)
        );

        await this.enviarCanalesExternos(personaColaboradora, notificacion);

        colectivo.registrarNotificacionEnviada(notificacion);
        personaColaboradora.recibirNotificacion(notificacion);

        await this.colectivoRepository.actualizar(colectivo);
        await this.personaColaboradoraRepository.actualizar(personaColaboradora);
        await this.notificacionRepository.actualizar(notificacion);

        return notificacion;
    }

    async obtenerRecibidas(personaColaboradoraId) {
        const personaColaboradora = await this.buscarPersonaColaboradora(personaColaboradoraId);
        return await this.notificacionRepository.buscarPorPersonaColaboradora(personaColaboradora.id);
    }

    async obtenerEnviadas(colectivoId) {
        const colectivo = await this.colectivoRepository.buscarPorId(colectivoId);
        if (!colectivo) throw new NotFoundError(`no existe el colectivo con id ${colectivoId}`);
        return await this.notificacionRepository.buscarPorColectivo(colectivo.id);
    }

    async enviarCanalesExternos(personaColaboradora, notificacion) {
        const mediosUtilizados = enviarExternos(
            personaColaboradora.mediosContacto ?? [],
            notificacion
        );

        for (const medioUtilizado of mediosUtilizados) {
            notificacion.mediosExternosUtilizados.push(medioUtilizado);
        }

        return mediosUtilizados;
    }

    async buscarPersonaColaboradora(personaColaboradoraId) {
        const personaColaboradora = await this.personaColaboradoraRepository.buscarPorId(personaColaboradoraId);
        if (!personaColaboradora) throw new NotFoundError(`no existe la persona colaboradora con id ${personaColaboradoraId}`);
        return personaColaboradora;
    }
}
