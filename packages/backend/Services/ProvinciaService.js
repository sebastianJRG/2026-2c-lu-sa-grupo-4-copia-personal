import { ConflictError } from "../errors/AppError.js";
import { Provincia } from "../Models/provincia.js";

export class ProvinciaService {
    constructor(provinciaRepository) {
        this.provinciaRepository = provinciaRepository;
    }

    async crear(request) {
        const provinciaAGuardar = request.nombre.toUpperCase();
        const existe = (await this.provinciaRepository.obtenerTodos()).some(provincia => provincia.nombre == provinciaAGuardar);
        if (existe) {
            throw new ConflictError("provincia ya existe");
        }
        const nuevaProvincia = new Provincia(provinciaAGuardar);
        return await this.provinciaRepository.crear(nuevaProvincia);
    }

    async obtenerProvincias() {
        return await this.provinciaRepository.obtenerTodos();
    }

    async buscarPorNombre(provinciaBuscada) {
        const nombreAFiltrar = provinciaBuscada.toUpperCase();
        
        const provinciaEncontrada = (await this.provinciaRepository.obtenerTodos()).find(
            provincia => provincia.nombre.toUpperCase() === nombreAFiltrar
        );

        return provinciaEncontrada || null; 
    }
}