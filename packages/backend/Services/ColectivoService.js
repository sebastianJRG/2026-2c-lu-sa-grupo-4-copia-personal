import { Colectivo } from "../Models/colectivo.js";
import { BadRequestError, ConflictError, ForbiddenError, NotFoundError } from "../errors/AppError.js";
import { idDeReferencia } from "../utils/propiedad.js";
import { MENSAJES_UBICACION } from "../Dto/crearColectivoRequest.js";
import { EstadoPostulacion } from "../Models/estadoPostulacion.js";
import { OrigenBaja } from "../Models/origenBaja.js";

export class ColectivoService {

    constructor(colectivoRepository, 
        paisService, 
        provinciaService, 
        tipoColectivoService, 
        postulacionRepository, 
        personaColaboradoraRepository) {
        this.colectivoRepository = colectivoRepository;
        this.paisService = paisService;
        this.provinciaService = provinciaService;
        this.tipoColectivoService = tipoColectivoService;
        this.postulacionRepository = postulacionRepository;
        this.personaColaboradoraRepository = personaColaboradoraRepository;
    }

    async crear(request, usuarioCreadorId) {
        const tipoColectivo = await this.buscarTipoColectivo(request.tipoColectivo);
        const pais = request.pais ? await this.buscarPais(request.pais) : null;
        const provincia = request.provincia ? await this.buscarProvincia(request.provincia) : null;

        const colectivo = new Colectivo(
            request.nombre,
            request.descripcion,
            tipoColectivo,
            pais,
            provincia,
            request.ciudad ?? null,
        );
        colectivo.usuarioCreador = usuarioCreadorId;

        return await this.colectivoRepository.crear(colectivo);
    }

    async actualizar(id, request) {
        const colectivo = await this.colectivoRepository.buscarPorId(id);
        if (!colectivo) throw new NotFoundError(`No existe colectivo con id '${id}'`);

        if (request.nombre !== undefined) colectivo.nombre = request.nombre;
        if (request.descripcion !== undefined) colectivo.descripcion = request.descripcion;
        if (request.tipoColectivo !== undefined) colectivo.tipoColectivo = await this.buscarTipoColectivo(request.tipoColectivo);
        if (request.pais !== undefined) colectivo.pais = request.pais ? await this.buscarPais(request.pais) : null;
        if (request.provincia !== undefined) colectivo.provincia = request.provincia ? await this.buscarProvincia(request.provincia) : null;
        if (request.ciudad !== undefined) colectivo.ciudad = request.ciudad || null;

        if (colectivo.provincia && !colectivo.pais) throw new BadRequestError(MENSAJES_UBICACION.provinciaSinPais);
        if (colectivo.ciudad && !colectivo.provincia) throw new BadRequestError(MENSAJES_UBICACION.ciudadSinProvincia);

        return await this.colectivoRepository.actualizar(colectivo);
    }

    async buscarTipoColectivo(nombre) {
        const tipoColectivo = await this.tipoColectivoService.buscarPorNombre(nombre);
        if (!tipoColectivo) throw new NotFoundError(`El tipo de colectivo '${nombre}' no existe.`);
        return tipoColectivo;
    }

    async buscarPais(nombre) {
        const pais = await this.paisService.buscarPorNombre(nombre);
        if (!pais) throw new NotFoundError(`El país '${nombre}' no existe.`);
        return pais;
    }

    async buscarProvincia(nombre) {
        const provincia = await this.provinciaService.buscarPorNombre(nombre);
        if (!provincia) throw new NotFoundError(`La provincia '${nombre}' no existe.`);
        return provincia;
    }

    async obtenerColectivos() {
        return await this.colectivoRepository.obtenerTodos();
    }

    async obtenerPostulaciones(id) {
        const colectivo = await this.colectivoRepository.buscarPorId(id);

        if (!colectivo) throw new NotFoundError(`No existe colectivo con id '${id}'`);

        return await this.postulacionRepository.buscarConDetalle({
            perfilesIds: colectivo.perfilesIds(),
        });
    }

    async desanotarColaborador(request, colectivoId) {

        const colaborador = await this.personaColaboradoraRepository.buscarPorId(request.personaColaboradoraId);
        if (!colaborador) throw new NotFoundError(`No existe colaborador con id '${request.personaColaboradoraId}'`);

        const postulacion = await this.postulacionRepository.buscarPorId(request.postulacionId);
        if (!postulacion) throw new NotFoundError(`No existe postulacion con id '${request.postulacionId}'`);

        if (!postulacion.personaColaboradoraId || String(postulacion.personaColaboradoraId) !== String(request.personaColaboradoraId))
            throw new NotFoundError("No se encontró al colaborador en la postulación seleccionada")

        const colectivo = await this.colectivoRepository.buscarPorId(colectivoId);
        const perfilesPropios = (colectivo?.perfilesIds() ?? []).map(String);
        if (!perfilesPropios.includes(idDeReferencia(postulacion.perfilId)))
            throw new ForbiddenError("Solo podés dar de baja colaboradores de proyectos de tu propio colectivo")

        if (postulacion.estado !== EstadoPostulacion.ACEPTADA) 
            throw new ConflictError("Para dar de baja a un colaborador de un proyecto, el estado de su postulacion debe ser ACEPTADA")

        postulacion.estado = EstadoPostulacion.BAJA;
        postulacion.fechaBaja = new Date();
        postulacion.origenBaja = OrigenBaja.COLECTIVO;

        return await this.postulacionRepository.actualizar(postulacion);
    }
}
