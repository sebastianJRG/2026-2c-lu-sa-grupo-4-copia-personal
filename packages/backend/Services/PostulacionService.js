import { NotFoundError, UnprocessableEntityError } from "../errors/AppError.js";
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

        const postulacion = new Postulacion(
            request.esAnonima,
            request.personaColaboradoraId,
            request.perfilId,
        )

        const resultado = await this.postulacionRepository.crear(postulacion);

        colaboradorExistente.agregarPostulacion(resultado);
        await this.personaColaboradoraRepository.actualizar(colaboradorExistente);
        
        //a checkear cuando thiago responda discord
        //perfilExistente.agregarPostulacion(resultado);

        //await this.perfilRepository.actualizar(perfilExistente);
        return resultado;
    }

    async obtenerPostulaciones() {
        return await this.postulacionRepository.obtenerTodos();
    }
}