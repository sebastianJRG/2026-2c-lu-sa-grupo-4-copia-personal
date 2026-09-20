import { ConflictError } from "../errors/AppError.js";
import { Provincia } from "../Models/provincia.js";

export class ProvinciaService {
    constructor(provinciaRepository) {
        this.provinciaRepository = provinciaRepository;
    }

    crear(request) {
        const provinciaAGuardar = request.nombre.toUpperCase();
        const existe = this.provinciaRepository.obtenerTodos().some(provincia => provincia.nombre == provinciaAGuardar);
        if (existe) {
            throw new ConflictError("provincia ya existe");
        }
        const nuevaProvincia = new Provincia(provinciaAGuardar);
        return this.provinciaRepository.crear(nuevaProvincia);
    }

    obtenerProvincias() {
        return this.provinciaRepository.obtenerTodos();
    }

    buscarPorNombre(provinciaBuscada) {
        const nombreAFiltrar = provinciaBuscada.toUpperCase();
        
        const provinciaEncontrada = this.provinciaRepository.obtenerTodos().find(
            provincia => provincia.nombre.toUpperCase() === nombreAFiltrar
        );

        return provinciaEncontrada || null; 
    }
}