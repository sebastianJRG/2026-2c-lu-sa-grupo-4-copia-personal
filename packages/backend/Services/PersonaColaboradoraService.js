import { PersonaColaboradora } from "../Models/personaColaboradora.js";
import { Cuenta } from "../Models/cuenta.js";
import { MedioContacto } from "../Models/medioContacto.js";
import { BadRequestError, ConflictError, NotFoundError } from "../errors/AppError.js";
import { MENSAJE_NOMBRE } from "../Dto/crearPersonaColaboradoraRequest.js";
import { EstadoPostulacion } from "../Models/estadoPostulacion.js";
import { OrigenBaja } from "../Models/origenBaja.js";

export class PersonaColaboradoraService {

    constructor(personaColaboradoraRepository, habilidadRepository, proyectoRepository, postulacionRepository) {
        this.personaColaboradoraRepository = personaColaboradoraRepository;
        this.habilidadRepository = habilidadRepository;
        this.proyectoRepository = proyectoRepository;
        this.postulacionRepository = postulacionRepository;
    }

    async crear(request) {
        const personaColaboradora = new PersonaColaboradora(
            request.nombreFantasia,
            request.nombre,
            request.apellido,
            request.pronombres,
            request.presentacion,
            this.armarCuentas(request.cuentas),
            await this.resolverHabilidades(request.habilidadesIds),
            this.armarMediosContacto(request.mediosContacto),
            request.aceptaMensajeriaInterna
        );

        return await this.personaColaboradoraRepository.crear(personaColaboradora);
    }

    async actualizar(id, request) {
        const persona = await this.personaColaboradoraRepository.buscarPorId(id);
        if (!persona) throw new NotFoundError(`no existe la persona colaboradora con id ${id}`);

        for (const campo of ["nombreFantasia", "nombre", "apellido"]) {
            if (request[campo] !== undefined) persona[campo] = request[campo] || null;
        }
        if (request.pronombres !== undefined) persona.pronombres = request.pronombres;
        if (request.presentacion !== undefined) persona.presentacion = request.presentacion;
        if (request.aceptaMensajeriaInterna !== undefined) persona.aceptaMensajeriaInterna = request.aceptaMensajeriaInterna;
        if (request.cuentas !== undefined) persona.cuentas = this.armarCuentas(request.cuentas);
        if (request.mediosContacto !== undefined) persona.mediosContacto = this.armarMediosContacto(request.mediosContacto);
        if (request.habilidadesIds !== undefined) persona.habilidades = await this.resolverHabilidades(request.habilidadesIds);

        if (!persona.nombreFantasia && !(persona.nombre && persona.apellido)) {
            throw new BadRequestError(MENSAJE_NOMBRE);
        }

        return await this.personaColaboradoraRepository.actualizar(persona);
    }

    async resolverHabilidades(ids = []) {
        return Promise.all(ids.map(async (id) => {
            const habilidad = await this.habilidadRepository.buscarPorId(id);
            if (!habilidad) throw new NotFoundError(`no existe la habilidad con id ${id}`);
            return habilidad;
        }));
    }

    armarCuentas(cuentas = []) {
        return cuentas.map((cuenta) => new Cuenta(cuenta.nombreUsuario, cuenta.tipoCuenta));
    }

    armarMediosContacto(mediosContacto = []) {
        return mediosContacto.map((medio) => new MedioContacto(medio.tipo, medio.valor));
    }

    async obtenerPersonasColaboradoras() {
        return await this.personaColaboradoraRepository.obtenerTodos();
    }

    agregarColaboracion(colaboracion) {
        
    }

    async obtenerProyectosCompatibles(personaColaboradoraId) {
        const persona = await this.personaColaboradoraRepository.buscarPorId(personaColaboradoraId);
        if (!persona) throw new NotFoundError(`no existe la persona colaboradora con id ${personaColaboradoraId}`);

        const proyectos = await this.proyectoRepository.obtenerTodos();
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
