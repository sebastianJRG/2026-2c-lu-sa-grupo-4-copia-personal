import { ConflictError } from "../errors/AppError.js";
import { TipoColectivo } from "../Models/tipoColectivo.js";

export class TipoColectivoService {
    constructor(tipoColectivoRepository) {
        this.tipoColectivoRepository = tipoColectivoRepository;
    }

    async crear(request) {
        const tipoColectivoAGuardar = request.nombre.toUpperCase();
        const existe = (await this.tipoColectivoRepository.obtenerTodos()).some(tipoColectivo => tipoColectivo.nombre == tipoColectivoAGuardar);
        if (existe) {
            throw new ConflictError("tipoColectivo ya existe");
        }
        const nuevoTipoColectivo = new TipoColectivo(tipoColectivoAGuardar);
        return await this.tipoColectivoRepository.crear(nuevoTipoColectivo);
    }

    async obtenerTipoColectivos() {
        return await this.tipoColectivoRepository.obtenerTodos();
    }

    async buscarPorNombre(tipoColectivoBuscado) {
        const nombreAFiltrar = tipoColectivoBuscado.toUpperCase();
        
        const tipoColectivoEncontrado = (await this.tipoColectivoRepository.obtenerTodos()).find(
            tipoColectivo => tipoColectivo.nombre.toUpperCase() === nombreAFiltrar
        );

        return tipoColectivoEncontrado || null; 
    }
}