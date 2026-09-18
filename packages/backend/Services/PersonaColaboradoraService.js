import { PersonaColaboradora } from "../Models/personaColaboradora.js";
import { Cuenta } from "../Models/cuenta.js";
import { NotFoundError } from "../errors/AppError.js";

export class PersonaColaboradoraService {

    constructor(personaColaboradoraRepository, habilidadRepository) {
        this.personaColaboradoraRepository = personaColaboradoraRepository;
        this.habilidadRepository = habilidadRepository;
    }

    crear(request) {
        const habilidades = request.habilidadesIds.map((id) => {
            const habilidad = this.habilidadRepository.buscarPorId(id);
            if (!habilidad) throw new NotFoundError(`no existe la habilidad con id ${id}`);
            return habilidad;
        });

        const cuentas = request.cuentas.map(
            (cuenta) => new Cuenta(cuenta.nombreUsuario, cuenta.tipoCuenta),
        );

        const personaColaboradora = new PersonaColaboradora(
            request.nombreFantasia,
            request.nombre,
            request.apellido,
            request.pronombres,
            request.presentacion,
            cuentas,
            habilidades,
        );

        return this.personaColaboradoraRepository.crear(personaColaboradora);
    }

    obtenerPersonasColaboradoras() {
        return this.personaColaboradoraRepository.obtenerTodos();
    }

    agregarColaboracion(colaboracion) {
        
    }
}
