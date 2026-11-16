import { ConflictError, NotFoundError, UnprocessableEntityError } from "../errors/AppError.js";
import { EstadoPostulacion } from "../Models/estadoPostulacion.js";
import { Postulacion } from "../Models/postulacion.js";
import { idDeReferencia, verificarProyectoPropio } from "../utils/propiedad.js";

const ESTADOS_QUE_BLOQUEAN = [EstadoPostulacion.PENDIENTE, EstadoPostulacion.ACEPTADA, EstadoPostulacion.RECHAZADA];

const MENSAJE_POSTULACION_PREVIA = {
    [EstadoPostulacion.PENDIENTE]: "Ya tenés una postulación pendiente en este proyecto",
    [EstadoPostulacion.ACEPTADA]: "Ya formás parte de este proyecto",
    [EstadoPostulacion.RECHAZADA]: "Tu postulación a este proyecto fue rechazada, no podés volver a postularte",
};

export class PostulacionService {

    constructor(perfilRepository, postulacionRepository, personaColaboradoraRepository, proyectoRepository) {
        this.perfilRepository = perfilRepository;
        this.postulacionRepository = postulacionRepository;
        this.personaColaboradoraRepository = personaColaboradoraRepository;
        this.proyectoRepository = proyectoRepository;
    }

    async crear(request) {

        const colaboradorExistente = await this.personaColaboradoraRepository.buscarPorId(request.personaColaboradoraId)
        if (!colaboradorExistente) throw new NotFoundError(`no existe colaborador con id ${request.personaColaboradoraId}`);

        const perfilExistente = await this.perfilRepository.buscarPorId(request.perfilId)
        if (!perfilExistente) throw new NotFoundError(`no existe perfil con id ${request.perfilId}`);

        const habilidadesRequeridas = perfilExistente.habilidadesRequeridas;

        const habilidadRequerida = habilidadesRequeridas.some(habRequerida =>
            colaboradorExistente.habilidades.some(habColab => habColab.codigo === habRequerida.codigo)
        );
        if (!habilidadRequerida) throw new UnprocessableEntityError(`No tenés ninguna de las habilidades que requiere este perfil`);

        const proyectoExistente = await this.proyectoRepository.buscarPorId(perfilExistente.proyectoId);

        // Chequeo aparte de busquedaAbierta: cerrar() ya la apaga, pero
        // PATCH /proyecto/:id permite volver a prender busquedaAbierta sin
        // tocar el estado, así que un proyecto CERRADO no debe aceptar
        // postulaciones pase lo que pase con ese otro campo.
        if (proyectoExistente.estaCerrado()) throw new ConflictError(
            `el proyecto asociado al perfil ${request.perfilId} está cerrado`)

        if (!proyectoExistente.busquedaAbierta) throw new ConflictError(
            `el proyecto asociado al perfil ${request.perfilId} no se encuentra con las postulaciones abiertas`)

        if (proyectoExistente.busquedaAbiertaHasta) {
            const hoyStr = new Date().toISOString().split('T')[0];
            const fechaLimiteStr = new Date(proyectoExistente.busquedaAbiertaHasta).toISOString().split('T')[0];

            if (hoyStr > fechaLimiteStr) throw new ConflictError(
                `el proyecto asociado al perfil ${request.perfilId} ya no se encuentra con las postulaciones abiertas`)
        }

        // Una persona no puede volver a postularse a ningún perfil de un
        // proyecto en el que ya tiene una postulación pendiente, aceptada o
        // rechazada (sea anónima o no). Solo una BAJA la libera para volver.
        const perfilesDelProyecto = (proyectoExistente.perfiles ?? []).map(perfil => String(perfil._id ?? perfil));
        if (!perfilesDelProyecto.includes(String(request.perfilId))) perfilesDelProyecto.push(String(request.perfilId));

        const postulacionPrevia = await this.postulacionRepository.buscarDePersonaEnPerfiles(
            request.personaColaboradoraId,
            perfilesDelProyecto,
            ESTADOS_QUE_BLOQUEAN,
        );
        if (postulacionPrevia) throw new ConflictError(MENSAJE_POSTULACION_PREVIA[postulacionPrevia.estado]);

        const postulacion = new Postulacion(
            request.esAnonima,
            request.personaColaboradoraId,
            request.perfilId,
        )

        const resultado = await this.postulacionRepository.crear(postulacion);

        colaboradorExistente.agregarPostulacion(resultado.id);
        await this.personaColaboradoraRepository.actualizar(colaboradorExistente);
        
        perfilExistente.agregarPostulacion(resultado.id);
        await this.perfilRepository.actualizar(perfilExistente);

        return resultado;
    }

    async obtenerPostulaciones(filtros = {}) {
        return await this.postulacionRepository.buscarConDetalle(filtros);
    }

    async actualizarEstadoPostulacion(id, estado, colectivoId) {

        const estadosValidos = [EstadoPostulacion.ACEPTADA, EstadoPostulacion.RECHAZADA];

        if (!estadosValidos.includes(estado)) { 
            throw new ConflictError("La postulacion solo se puede cambiar a ACEPTADA o RECHAZADA")
        }

        const postulacion = await this.postulacionRepository.buscarPorId(id);
        if (!postulacion) throw new NotFoundError(`no existe postulacion con id ${id}`);

        const perfilPostulado = await this.perfilRepository.buscarPorId(postulacion.perfilId);
        if (!perfilPostulado) throw new NotFoundError(`no existe perfil con id ${postulacion.perfilId}`);

        const proyectoId = idDeReferencia(perfilPostulado.proyectoId);
        const proyecto = proyectoId ? await this.proyectoRepository.buscarPorId(proyectoId) : null;
        if (!proyecto) throw new NotFoundError(`el perfil ${postulacion.perfilId} no pertenece a ningún proyecto`);

        verificarProyectoPropio(proyecto, colectivoId);

        if (postulacion.estado !== EstadoPostulacion.PENDIENTE) {
            throw new ConflictError("Sólo se puede aceptar o rechazar una postulación en estado PENDIENTE");
        }
        if (postulacion.estado == EstadoPostulacion.ACEPTADA && estado == EstadoPostulacion.ACEPTADA)
            throw new ConflictError("El estado de la postulacion ya es ACEPTADA")

        if (postulacion.estado == EstadoPostulacion.RECHAZADA && estado == EstadoPostulacion.RECHAZADA)
            throw new ConflictError("El estado de la postulacion ya es RECHAZADA")

        // perfil.postulaciones acumula TODAS las postulaciones que pasaron por
        // este perfil (pendientes, rechazadas, de baja, todo) desde que se
        // crean, no solo las aceptadas: no sirve para medir el cupo ocupado.
        // Y el límite solo tiene sentido al aceptar, nunca al rechazar.
        if (estado === EstadoPostulacion.ACEPTADA) {
            if (perfilPostulado.limiteColaboraciones != null) {
                const aceptadas = await this.postulacionRepository.buscarPorFiltro({
                    perfilId: postulacion.perfilId,
                    estado: EstadoPostulacion.ACEPTADA,
                });

                if (aceptadas.length >= perfilPostulado.limiteColaboraciones)
                    throw new ConflictError("Se alcanzó el limite de colaboraciones")
            }
        }

        postulacion.estado = estado;
        postulacion.fechaRevision = new Date();

        return await this.postulacionRepository.actualizar(postulacion);
    }
}