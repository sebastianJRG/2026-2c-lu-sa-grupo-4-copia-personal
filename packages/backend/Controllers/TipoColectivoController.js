import { CrearTipoColectivoRequest } from "../Dto/crearTipoColectivoRequest.js";

export class TipoColectivoController {

    constructor(tipoColectivoService) {
        this.tipoColectivoService = tipoColectivoService;
    }

    crearTipoColectivo = (req, res, next) => {
        try {
            const request = new CrearTipoColectivoRequest(req.body ?? {});

            const tipoColectivoCreado = this.tipoColectivoService.crear(request);

            return res.status(201).json({
                id: tipoColectivoCreado.id,
                nombre: tipoColectivoCreado.nombre,
            });
        } catch (error) {
            return next(error);
        }
    }

    obtenerTipoColectivos = (req, res, next) => {
        try {
            return res.status(200).json({
                data: this.tipoColectivoService.obtenerTipoColectivos()
            });
        } catch (error) {
            return next(error);
        }
    }
}