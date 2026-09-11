import { CrearPersonaColaboradoraRequest } from "../Dto/crearPersonaColaboradoraRequest.js";

export class PersonaColaboradoraController {

    constructor(personaColaboradoraService) {
        this.personaColaboradoraService = personaColaboradoraService;
    }

    crearPersonaColaboradora = (req, res) => {
        let colaborador;
        try {
            colaborador = new CrearPersonaColaboradoraRequest(req.body ?? {});
        } catch (error) {
            return res.status(400).json({ error: error.message });
        }

        try {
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
            return res.status(400).json({ error: error.message });
        }
    }

    obtenerPersonasColaboradoras = (req, res) => {
        res.status(200).json({
            data: this.personaColaboradoraService.obtenerPersonasColaboradoras()
        })
    }
}
