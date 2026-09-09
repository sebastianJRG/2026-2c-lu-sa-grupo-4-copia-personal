import { Colectivo } from "../Models/colectivo.js";
import { TipoColectivo } from "../Models/tipoColectivo.js";
import { Pais } from "../Models/pais.js";
import { Provincia } from "../Models/provincia.js";

export class ColectivoService {

    constructor(colectivoRepository) {
        this.colectivoRepository = colectivoRepository;
    }

    crear(request) {
        const colectivo = new Colectivo(
            request.nombre,
            request.descripcion,
            new TipoColectivo(request.tipoColectivo),
            new Pais(request.pais),
            new Provincia(request.provincia),
            request.ciudad,
        );

        return this.colectivoRepository.crear(colectivo);
    }

    obtenerColectivos() {
        return this.colectivoRepository.obtenerTodos();
    }
}
