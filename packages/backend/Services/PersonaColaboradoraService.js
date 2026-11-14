import { PersonaColaboradora } from "../Models/personaColaboradora.js";
import { Cuenta } from "../Models/cuenta.js";
import { MedioContacto } from "../Models/medioContacto.js";
import { BadRequestError, ConflictError, ForbiddenError, NotFoundError } from "../errors/AppError.js";
import { EstadoPostulacion } from "../Models/estadoPostulacion.js";
import { OrigenBaja } from "../Models/origenBaja.js";

export class PersonaColaboradoraService {

    constructor(personaColaboradoraRepository, habilidadRepository, proyectoRepository, postulacionRepository, colectivoRepository) {
        this.personaColaboradoraRepository = personaColaboradoraRepository;
        this.habilidadRepository = habilidadRepository;
        this.proyectoRepository = proyectoRepository;
        this.colectivoRepository = colectivoRepository;
        this.postulacionRepository = postulacionRepository;
    }

    async crear(request) {
        const habilidades = await Promise.all(request.habilidadesIds.map(async (id) => {
            const habilidad = await this.habilidadRepository.buscarPorId(id);
            if (!habilidad) throw new NotFoundError(`no existe la habilidad con id ${id}`);
            return habilidad;
        }));

        const cuentas = request.cuentas.map(
            (cuenta) => new Cuenta(cuenta.nombreUsuario, cuenta.tipoCuenta),
        );

        const mediosContacto = request.mediosContacto.map(
            (medio) => new MedioContacto(medio.tipo, medio.valor)
        );

        const personaColaboradora = new PersonaColaboradora(
            request.nombreFantasia,
            request.nombre,
            request.apellido,
            request.pronombres,
            request.presentacion,
            cuentas,
            habilidades,
            mediosContacto,
            request.aceptaMensajeriaInterna
        );

        return await this.personaColaboradoraRepository.crear(personaColaboradora);
    }

    async obtenerPersonasColaboradoras() {
        return await this.personaColaboradoraRepository.obtenerTodos();
    }

    agregarColaboracion(colaboracion) {
        
    }

    async obtenerPorId(id) {
        const persona = await this.personaColaboradoraRepository.buscarPorId(id);
        if (!persona) throw new NotFoundError(`no existe la persona colaboradora con id ${id}`);
        return persona;
    }

    async obtenerContacto(personaColaboradoraId, colectivoId) {
        if (!colectivoId) throw new BadRequestError("colectivoId es requerido");

        const persona = await this.obtenerPorId(personaColaboradoraId);

        const colectivo = await this.colectivoRepository.buscarPorId(colectivoId);
        if (!colectivo) throw new NotFoundError(`no existe colectivo con id ${colectivoId}`);

        const aceptadas = await this.postulacionRepository.buscarPorFiltro({
            personaColaboradoraId: persona.id,
            estado: EstadoPostulacion.ACEPTADA,
            perfilId: { $in: colectivo.perfilesIds() },
        });

        if (aceptadas.length === 0) throw new ForbiddenError(
            "Solo los colectivos con una postulación aceptada de esta persona pueden ver sus datos de contacto");

        return persona.mediosContacto;
    }

    async obtenerProyectosCompatibles(personaColaboradoraId) {
        const persona = await this.personaColaboradoraRepository.buscarPorId(personaColaboradoraId);
        if (!persona) throw new NotFoundError(`no existe la persona colaboradora con id ${personaColaboradoraId}`);

        const proyectos = await this.proyectoRepository.obtenerTodosConUbicacion();
        return proyectos
            .filter((proyecto) => proyecto.esCompatibleCon(persona))
            .map((proyecto) => ({ proyecto, perfilesCompatibles: proyecto.perfilesCompatiblesCon(persona) }));
    }

    async desanotarPostulacion(request) {
        const persona = await this.personaColaboradoraRepository.buscarPorId(request.personaColaboradoraId);
        if (!persona) throw new NotFoundError(`no existe la persona colaboradora con id ${request.personaColaboradoraId}`);

        const postulacion = await this.postulacionRepository.buscarPorId(request.postulacionId);
        if (!postulacion) throw new NotFoundError(`No existe postulacion con id '${request.postulacionId}'`);

        if (!postulacion.personaColaboradoraId || String(postulacion.personaColaboradoraId) !== String(request.personaColaboradoraId))
            throw new NotFoundError("No se encontró al colaborador en la postulación seleccionada")
        
        if (postulacion.estado !== EstadoPostulacion.ACEPTADA) 
            throw new ConflictError("Para dar de baja a un colaborador de un proyecto, el estado de su postulacion debe ser ACEPTADA")

        postulacion.estado = EstadoPostulacion.BAJA;
        postulacion.fechaBaja = new Date();
        postulacion.origenBaja = OrigenBaja.PERSONA_COLABORADORA;

        return await this.postulacionRepository.actualizar(postulacion);
    }
}
