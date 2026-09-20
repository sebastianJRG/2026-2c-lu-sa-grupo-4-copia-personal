import { ConflictError } from "../errors/AppError.js";
import { Pais } from "../Models/pais.js";

export class PaisService {
    constructor(paisRepository) {
        this.paisRepository = paisRepository;
    }

    crear(request) {
        const paisAGuardar = request.nombre.toUpperCase();
        const existe = this.paisRepository.obtenerTodos().some(pais => pais.nombre == paisAGuardar);
        if (existe) {
            throw new ConflictError("pais ya existe");
        }
        const nuevoPais = new Pais(paisAGuardar);
        return this.paisRepository.crear(nuevoPais);
    }

    obtenerPaises() {
        return this.paisRepository.obtenerTodos();
    }

    buscarPorNombre(paisBuscado) {
        const nombreAFiltrar = paisBuscado.toUpperCase();
        
        const paisEncontrado = this.paisRepository.obtenerTodos().find(
            pais => pais.nombre.toUpperCase() === nombreAFiltrar
        );

        return paisEncontrado || null; 
    }
}