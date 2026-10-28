import { CrearColaboracionRequest } from "../Dto/crearColaboracionRequest.js";

export class ColaboracionController {
    constructor(colaboracionService) {
        this.colaboracionService = colaboracionService;
    }

    crearColaboracion = async (req, res, next) => {
        let colaboracion;
        try {
            colaboracion = new CrearColaboracionRequest(req.body ?? {});

            const colaboracionCreada = await this.colaboracionService.crear(colaboracion);

            return res.status(201).json({
                id: colaboracionCreada.id,
                fechaInscripcion: colaboracionCreada.fechaInscripcion,
                personaColaboradoraId: colaboracionCreada.personaColaboradoraId,
                proyectoId: colaboracionCreada.proyectoId,
                anonimidad: colaboracionCreada.anonimidad,
            });
        } catch (error) {
            return next(error);
        }
    };

    obtenerColaboraciones = async (req, res, next) => {
        try {
            res.status(200).json({
                data: await this.colaboracionService.obtenerColaboraciones(),
            });
        } catch (error) {
            return next(error);
        }
    };
}
