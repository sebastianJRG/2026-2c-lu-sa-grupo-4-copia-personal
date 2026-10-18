import { NotFoundError, UnprocessableEntityError } from "../errors/AppError.js";
import { Colaboracion } from "../Models/colaboracion.js";

export class ColaboracionService {

    constructor(proyectoRepository, colaboracionRepository, personaColaboradoraRepository) {
        this.proyectoRepository = proyectoRepository;
        this.colaboracionRepository = colaboracionRepository;
        this.personaColaboradoraRepository = personaColaboradoraRepository;
    }

    async crear(request) {

        const colaboradorExistente = await this.personaColaboradoraRepository.buscarPorId(request.personaColaboradoraId)
        if (!colaboradorExistente) throw new NotFoundError(`no existe colaborador con id ${request.personaColaboradoraId}`);

        const proyectoExistente = await this.proyectoRepository.buscarPorId(request.proyectoId)
        if (!proyectoExistente) throw new NotFoundError(`no existe proyecto con id ${request.proyectoId}`);

        const habilidadesRequeridas = proyectoExistente.perfiles.flatMap(perfil => perfil.habilidadesRequeridas);

        const habilidadRequerida = habilidadesRequeridas.some(habRequerida =>
            colaboradorExistente.habilidades.some(habColab => habColab.codigo === habRequerida.codigo)
        );
        if (!habilidadRequerida) throw new UnprocessableEntityError(`La persona colaboradora no cumple con ninguna habilidad requerida para el proyecto`);

        const colaboracion = new Colaboracion(
            request.personaColaboradoraId,
            request.proyectoId,
            request.anonimidad
        )

        const resultado = await this.colaboracionRepository.crear(colaboracion);

        colaboradorExistente.agregarColaboracion(resultado);
        proyectoExistente.agregarColaboracion(resultado);

        await this.personaColaboradoraRepository.actualizar(colaboradorExistente);
        await this.proyectoRepository.actualizar(proyectoExistente);

        return resultado;
    }

    async obtenerColaboraciones() {
        return await this.colaboracionRepository.obtenerTodos();
    }
}