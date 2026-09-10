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
        if (!colaboradorExistente) throw new Error(`no existe colaborador con id ${request.personaColaboradoraId}`);

        const proyectoExistente = this.proyectoRepository.buscarPorId(proyectoId)
        if (!proyectoExistente) throw new Error(`no existe proyecto con id ${request.proyectoId}`);

        

        const colaboracion = new Colaboracion(
            request.fechaInscripcion,
            request.personaColaboradoraId,
            request.proyectoId
        )

        return this.colaboracionRepository.crear(colaboracion);
    }
}