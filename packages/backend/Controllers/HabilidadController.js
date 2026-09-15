import { CrearHabilidadRequest } from "../Dto/crearHabilidadRequest.js";
import { AppError } from "../errors/AppError.js";

export class HabilidadController {

    constructor(habilidadService) {
        this.habilidadService = habilidadService;
    }

    crearHabilidad = (req, res) => {
        let habilidad;
        try {
            habilidad = new CrearHabilidadRequest(req.body ?? {});

            const habilidadCreada = this.habilidadService.crear(habilidad);

            return res.status(201).json({
                id: habilidadCreada.id,
                titulo: habilidadCreada.titulo,
                codigo: habilidadCreada.codigo,
                descripcion: habilidadCreada.descripcion,
            });
        } catch (error) {

            if(error instanceof AppError) {
                return res.status(error.status).json({
                    error: error.message,
                    timestamp: error.timestamp
                });
            }

            return res.status(500).json({ error: error.message });
        }
    }

    obtenerHabilidades = (req, res) => {
        res.status(200).json({
            data: this.habilidadService.obtenerHabilidades()
        })
    }
}
