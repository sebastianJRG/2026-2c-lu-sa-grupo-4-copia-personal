import { ConflictError } from "../errors/AppError.js";
import { Pais } from "../Models/pais.js";

export class PaisService {
    constructor(paisRepository) {
        this.paisRepository = paisRepository;
    }

    async crear(request) {
        const paisAGuardar = request.nombre.toUpperCase();
        const existe = (await this.paisRepository.obtenerTodos()).some(pais => pais.nombre == paisAGuardar);
        if (existe) {
            throw new ConflictError("pais ya existe");
        }
        const nuevoPais = new Pais(paisAGuardar);
        return await this.paisRepository.crear(nuevoPais);
    }

    async obtenerPaises() {
        return await this.paisRepository.obtenerTodos();
    }

    async buscarPorNombre(paisBuscado) {
        const nombreAFiltrar = paisBuscado.toUpperCase();
        
        const paisEncontrado = (await this.paisRepository.obtenerTodos()).find(
            pais => pais.nombre.toUpperCase() === nombreAFiltrar
        );

        return paisEncontrado || null; 
    }
}