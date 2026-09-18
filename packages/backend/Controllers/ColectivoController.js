import { CrearColectivoRequest } from "../Dto/crearColectivoRequest.js";
import { AppError } from "../errors/AppError.js";

export class ColectivoController {

    constructor(colectivoService) {
        this.colectivoService = colectivoService;
    }

    crearColectivo = (req, res, next) => {
        let colectivo;
        try {
            colectivo = new CrearColectivoRequest(req.body ?? {});

            const colectivoCreado = this.colectivoService.crear(colectivo);

            return res.status(201).json({
                id: colectivoCreado.id,
                nombre: colectivoCreado.nombre,
                descripcion: colectivoCreado.descripcion,
                tipoColectivo: colectivoCreado.tipoColectivo.nombre,
                pais: colectivoCreado.pais.nombre,
                provincia: colectivoCreado.provincia.nombre,
                ciudad: colectivoCreado.ciudad,
            });
        } catch (error) {
            return next(error)
        }
    }

    obtenerColectivos = (req, res, next) => {
        try {
            res.status(200).json({
                data: this.colectivoService.obtenerColectivos()
            })
        } catch (error) {
            return next(error)
        }
    }
}
