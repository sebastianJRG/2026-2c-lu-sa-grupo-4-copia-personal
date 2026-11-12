import { Colectivo } from "../Models/colectivo.js";
import { BadRequestError, NotFoundError } from "../errors/AppError.js";
import { MENSAJES_UBICACION } from "../Dto/crearColectivoRequest.js";

export class ColectivoService {

    constructor(colectivoRepository, paisService, provinciaService, tipoColectivoService, postulacionRepository) {
        this.colectivoRepository = colectivoRepository;
        this.paisService = paisService;
        this.provinciaService = provinciaService;
        this.tipoColectivoService = tipoColectivoService;
        this.postulacionRepository = postulacionRepository;
    }

    async crear(request) {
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

        // Extrae los IDs de los perfiles asociados a los proyectos del colectivo
        const proyectos = colectivo.proyectos || [];
        const perfilesIds = proyectos.flatMap(proyecto => 
            (proyecto.perfiles || []).map(perfil => perfil._id || perfil)
        );

        // Consulta al postulacionRepository filtrando directamente por los perfiles
        return await this.postulacionRepository.buscarPorFiltro({
            perfilId: { $in: perfilesIds }
        });
    }
}
