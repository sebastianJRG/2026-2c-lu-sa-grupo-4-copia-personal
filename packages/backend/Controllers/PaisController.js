import { CrearPaisRequest } from "../Dto/crearPaisRequest.js";

export class PaisController {

    constructor(paisService) {
        this.paisService = paisService;
    }

    crearPais = (req, res, next) => {
        try {
            const request = new CrearPaisRequest(req.body ?? {});

            const paisCreado = this.paisService.crear(request);

            return res.status(201).json({
                id: paisCreado.id,
                nombre: paisCreado.nombre,
            });
        } catch (error) {
            return next(error);
        }
    }

    obtenerPaises = (req, res, next) => {
        try {
            return res.status(200).json({
                data: this.paisService.obtenerPaises()
            });
        } catch (error) {
            return next(error);
        }
    }
}