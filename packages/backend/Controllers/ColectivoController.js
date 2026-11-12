import { CrearColectivoRequest } from "../Dto/crearColectivoRequest.js";
import { AppError } from "../errors/AppError.js";

export class ColectivoController {

    constructor(colectivoService) {
        this.colectivoService = colectivoService;
    }

    crearColectivo = async (req, res, next) => {
        let colectivo;
        try {
            colectivo = new CrearColectivoRequest(req.body ?? {});

            const colectivoCreado = await this.colectivoService.crear(colectivo);

            return res.status(201).json({
                id: colectivoCreado.id,
                nombre: colectivoCreado.nombre,
                descripcion: colectivoCreado.descripcion,
                tipoColectivo: colectivoCreado.tipoColectivo.nombre,
                pais: colectivoCreado.pais?.nombre ?? null,
                provincia: colectivoCreado.provincia?.nombre ?? null,
                ciudad: colectivoCreado.ciudad ?? null,
            });
        } catch (error) {
            return next(error)
        }
    }

    obtenerColectivos = async (req, res, next) => {
        try {
            res.status(200).json({
                data: await this.colectivoService.obtenerColectivos()
            })
        } catch (error) {
            return next(error);
        }
    }

    obtenerPostulaciones = async (req, res, next) => {
        try {
            res.status(200).json({
                data: await this.colectivoService.obtenerPostulaciones(req.params.id)
            })
        } catch(error) {
            return next(error);
        }
    }
}
