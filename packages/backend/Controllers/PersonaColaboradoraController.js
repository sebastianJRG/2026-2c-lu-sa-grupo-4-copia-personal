import { CrearPersonaColaboradoraRequest } from "../Dto/crearPersonaColaboradoraRequest.js";
import { AppError } from "../errors/AppError.js";

export class PersonaColaboradoraController {

    constructor(personaColaboradoraService) {
        this.personaColaboradoraService = personaColaboradoraService;
    }

    crearPersonaColaboradora = (req, res) => {
        let colaborador;
        try {
            colaborador = new CrearPersonaColaboradoraRequest(req.body ?? {});

            const colaboradorCreado = this.personaColaboradoraService.crear(colaborador);

            return res.status(201).json({
                id: colaboradorCreado.id,
                nombreFantasia: colaboradorCreado.nombreFantasia,
                nombre: colaboradorCreado.nombre,
                apellido: colaboradorCreado.apellido,
                pronombres: colaboradorCreado.pronombres,
                presentacion: colaboradorCreado.presentacion,
                cuentas: colaboradorCreado.cuentas.map((cuenta) => ({
                    nombreUsuario: cuenta.nombreUsuario,
                    tipoCuenta: cuenta.tipoCuenta,
                })),
                habilidades: colaboradorCreado.habilidades.map((habilidad) => ({
                    id: habilidad.id,
                    titulo: habilidad.titulo,
                    codigo: habilidad.codigo,
                })),
            });
        } catch (error) {

            if (error instanceof AppError) {
                return res.status(error.status).json({
                    error: error.message,
                    timestamp: error.timestamp
                });
            }

            return res.status(500).json({ error: error.message });
        }
    }

    obtenerPersonasColaboradoras = (req, res) => {
        res.status(200).json({
            data: this.personaColaboradoraService.obtenerPersonasColaboradoras()
        })
    }
}
