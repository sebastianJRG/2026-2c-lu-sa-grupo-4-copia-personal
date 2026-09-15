import { CrearColaboracionRequest } from "../Dto/crearColaboracionRequest.js";
import { AppError } from "../errors/AppError.js";

export class ColaboracionController {

    constructor(colaboracionService) {
        this.colaboracionService = colaboracionService;
    }

    crearColaboracion = (req, res) => {
        let colaboracion;
        try {
            
            colaboracion = new CrearColaboracionRequest(req.body ?? {});

            const colaboracionCreada = this.colaboracionService.crear(colaboracion);

            return res.status(201).json({
                id: colaboracionCreada.id,
                fechaInscripcion: colaboracionCreada.fechaInscripcion,
                personaColaboradoraId: colaboracionCreada.personaColaboradoraId,
                proyectoId: colaboracionCreada.proyectoId,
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

    obtenerColaboraciones = (req, res) => {
        res.status(200).json({
            data: this.colaboracionService.obtenerColaboraciones()
        })
    }
}
