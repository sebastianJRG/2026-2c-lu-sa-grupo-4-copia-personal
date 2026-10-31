import { ConflictError, NotFoundError, UnprocessableEntityError } from "../errors/AppError.js";
import { EstadoPostulacion } from "../Models/estadoPostulacion.js";
import { Postulacion } from "../Models/postulacion.js";

export class PostulacionService {

    constructor(perfilRepository, postulacionRepository, personaColaboradoraRepository) {
        this.perfilRepository = perfilRepository;
        this.postulacionRepository = postulacionRepository;
        this.personaColaboradoraRepository = personaColaboradoraRepository;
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
        if (!habilidadRequerida) throw new UnprocessableEntityError(`La persona colaboradora no cumple con ninguna habilidad requerida para el proyecto`);

        if (!perfilExistente.proyecto.busquedaAbierta) throw new ConflictError(
            `el proyecto asociado al perfil ${request.perfilId} no se encuentra con las postulaciones abiertas`)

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

    async obtenerPostulaciones() {
        return await this.postulacionRepository.obtenerTodos();
    }

    async actualizarEstadoPostulacion(id, estado) {

        const estadosValidos = [EstadoPostulacion.ACEPTADA, EstadoPostulacion.RECHAZADA];

        if (!estadosValidos.includes(estado)) { 
            throw new ConflictError("La postulacion solo se puede cambiar a ACEPTADA o RECHAZADA")
        }

        const postulacion = await this.postulacionRepository.buscarPorId(id);

        if (postulacion.estado == EstadoPostulacion.ACEPTADA && estado == EstadoPostulacion.ACEPTADA)
            throw new ConflictError("El estado de la postulacion ya es ACEPTADA")

        if (postulacion.estado == EstadoPostulacion.RECHAZADA && estado == EstadoPostulacion.RECHAZADA)
            throw new ConflictError("El estado de la postulacion ya es RECHAZADA")

        const perfilPostulado = await this.perfilRepository.buscarPorId(postulacion.perfilId)
        
        if (perfilPostulado.limiteColaboraciones === perfilPostulado.postulaciones.length) 
            throw new ConflictError("Se alcanzó el limite de colaboraciones")

        postulacion.estado = estado;
        postulacion.fechaRevision = new Date();

        return await this.postulacionRepository.actualizar(postulacion);
    }
}