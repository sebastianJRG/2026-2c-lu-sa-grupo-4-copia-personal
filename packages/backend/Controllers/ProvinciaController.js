import { CrearProvinciaRequest } from "../Dto/crearProvinciaRequest.js";

export class ProvinciaController {

    constructor(provinciaService) {
        this.provinciaService = provinciaService;
    }

    crearProvincia = (req, res, next) => {
        try {
            const request = new CrearProvinciaRequest(req.body ?? {});

            const provinciaCreada = this.provinciaService.crear(request);

            return res.status(201).json({
                id: provinciaCreada.id,
                nombre: provinciaCreada.nombre,
            });
        } catch (error) {
            return next(error);
        }
    }

    obtenerProvincias = (req, res, next) => {
        try {
            return res.status(200).json({
                data: this.provinciaService.obtenerProvincias()
            });
        } catch (error) {
            return next(error);
        }
    }
}