import { CrearPostulacionRequest } from "../Dto/crearPostulacionRequest.js";

export class PostulacionController {
    constructor(postulacionService) {
        this.postulacionService = postulacionService;
    }

    crearPostulacion = async (req, res, next) => {
        let postulacion;
        try {
            postulacion = new CrearPostulacionRequest(req.body ?? {});

            const postulacionCreada = await this.postulacionService.crear(postulacion);

            return res.status(201).json({
                id: postulacionCreada.id,
                fechaPostulacion: postulacionCreada.fechaPostulacion,
                estado: postulacionCreada.estado,
                esAnonima: postulacionCreada.esAnonima,
                personaColaboradoraId: postulacionCreada.personaColaboradoraId,
                perfilId: postulacionCreada.perfilId
            });
        } catch (error) {
            return next(error);
        }
    };

    obtenerPostulaciones = async (req, res, next) => {
        try {
            res.status(200).json({
                data: await this.postulacionService.obtenerPostulaciones(),
            });
        } catch (error) {
            return next(error);
        }
    };
}
