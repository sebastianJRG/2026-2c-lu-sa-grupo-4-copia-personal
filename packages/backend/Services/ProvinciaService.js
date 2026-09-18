import { ConflictError } from "../errors/AppError";
import { Provincia } from "../Models/provincia";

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

    obtenerProvincia() {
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