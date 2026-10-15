import { NotFoundError, UnprocessableEntityError } from "../errors/AppError.js";
import { Colaboracion } from "../Models/colaboracion.js";

export class ColaboracionService {

    constructor(proyectoRepository, colaboracionRepository, personaColaboradoraRepository) {
        this.proyectoRepository = proyectoRepository;
        this.colaboracionRepository = colaboracionRepository;
        this.personaColaboradoraRepository = personaColaboradoraRepository;
    }

    crear(request) {

        const personaId = Number(request.personaColaboradoraId);
        const proyectoId = Number(request.proyectoId);

        const colaboradorExistente = this.personaColaboradoraRepository.buscarPorId(personaId)
        if (!colaboradorExistente) throw new NotFoundError(`no existe colaborador con id ${request.personaColaboradoraId}`);

        const proyectoExistente = this.proyectoRepository.buscarPorId(proyectoId)
        if (!proyectoExistente) throw new NotFoundError(`no existe proyecto con id ${request.proyectoId}`);

        const codigosHabilidadesColaborador = colaboradorExistente.habilidades.map(habilidad => habilidad.codigo);
        console.log(codigosHabilidadesColaborador);

        const perfiles = proyectoExistente.perfiles;
        console.log(perfiles);


        if (!proyectoExistente.perfiles.some(perfil => perfil.esCompatible(codigosHabilidadesColaborador)))
            throw new UnprocessableEntityError(`La persona colaboradora no cumple con ninguna habilidad requerida para el proyecto`);

        /*
        const habilidadRequerida = proyectoExistente.habilidadesRequeridas.some(habRequerida =>
            colaboradorExistente.habilidades.some(habColab => habColab.codigo === habRequerida.codigo)
        );
        if (!habilidadRequerida) throw new UnprocessableEntityError(`La persona colaboradora no cumple con ninguna habilidad requerida para el proyecto`);
        */
        const colaboracion = new Colaboracion(
            request.personaColaboradoraId,
            request.proyectoId
        )

        const resultado = this.colaboracionRepository.crear(colaboracion);

        colaboradorExistente.agregarColaboracion(resultado);
        proyectoExistente.agregarColaboracion(resultado);
        
        return resultado;
    }

    obtenerColaboraciones() {
        return this.colaboracionRepository.obtenerTodos();
    }
}