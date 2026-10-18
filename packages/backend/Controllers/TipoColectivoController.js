import { CrearTipoColectivoRequest } from "../Dto/crearTipoColectivoRequest.js";

export class TipoColectivoController {

    constructor(tipoColectivoService) {
        this.tipoColectivoService = tipoColectivoService;
    }

    crearTipoColectivo = async (req, res, next) => {
        try {
            const request = new CrearTipoColectivoRequest(req.body ?? {});

            const tipoColectivoCreado = await this.tipoColectivoService.crear(request);

            return res.status(201).json({
                id: tipoColectivoCreado.id,
                nombre: tipoColectivoCreado.nombre,
            });
        } catch (error) {
            return next(error);
        }
    }

    obtenerTipoColectivos = async (req, res, next) => {
        try {
            return res.status(200).json({
                data: await this.tipoColectivoService.obtenerTipoColectivos()
            });
        } catch (error) {
            return next(error);
        }
    }
}