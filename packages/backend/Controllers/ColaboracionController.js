import { CrearColaboracionRequest } from "../Dto/crearColaboracionRequest.js";
import { AppError } from "../errors/AppError.js";

export class ColaboracionController {

    constructor(colaboracionService) {
        this.colaboracionService = colaboracionService;
    }

    crearColaboracion = (req, res, next) => {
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

            return next(error)
        }
    }

    obtenerColaboraciones = (req, res, next) => {
        try {
            res.status(200).json({
                data: this.colaboracionService.obtenerColaboraciones()
            })
        } catch(error) {
            return next(error)
        }
    }
}
