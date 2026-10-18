import { PersonaColaboradora } from "../Models/personaColaboradora.js";
import { Cuenta } from "../Models/cuenta.js";
import { MedioContacto } from "../Models/medioContacto.js";
import { NotFoundError } from "../errors/AppError.js";

export class PersonaColaboradoraService {

    constructor(personaColaboradoraRepository, habilidadRepository, proyectoRepository) {
        this.personaColaboradoraRepository = personaColaboradoraRepository;
        this.habilidadRepository = habilidadRepository;
        this.proyectoRepository = proyectoRepository;
    }

    async crear(request) {
        const habilidades = await Promise.all(request.habilidadesIds.map(async (id) => {
            const habilidad = await this.habilidadRepository.buscarPorId(id);
            if (!habilidad) throw new NotFoundError(`no existe la habilidad con id ${id}`);
            return habilidad;
        }));

        const cuentas = request.cuentas.map(
            (cuenta) => new Cuenta(cuenta.nombreUsuario, cuenta.tipoCuenta),
        );

        const mediosContacto = request.mediosContacto.map(
            (medio) => new MedioContacto(medio.tipo, medio.valor)
        );

        const personaColaboradora = new PersonaColaboradora(
            request.nombreFantasia,
            request.nombre,
            request.apellido,
            request.pronombres,
            request.presentacion,
            cuentas,
            habilidades,
            mediosContacto,
            request.aceptaMensajeriaInterna
        );

        return await this.personaColaboradoraRepository.crear(personaColaboradora);
    }

    async obtenerPersonasColaboradoras() {
        return await this.personaColaboradoraRepository.obtenerTodos();
    }

    agregarColaboracion(colaboracion) {
        
    }

    async obtenerProyectosCompatibles(personaColaboradoraId) {
        const persona = await this.personaColaboradoraRepository.buscarPorId(personaColaboradoraId);
        if (!persona) throw new NotFoundError(`no existe la persona colaboradora con id ${personaColaboradoraId}`);

        const proyectos = await this.proyectoRepository.obtenerTodos();
        return proyectos
            .filter((proyecto) => proyecto.esCompatibleCon(persona))
            .map((proyecto) => ({ proyecto, perfilesCompatibles: proyecto.perfilesCompatiblesCon(persona) }));
    }
}
