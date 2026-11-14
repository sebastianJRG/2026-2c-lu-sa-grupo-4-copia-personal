import { CrearColectivoRequest } from "../Dto/crearColectivoRequest.js";
import { BajaColaboradorRequest } from "../Dto/bajaColaboradorRequest.js";
import { aPostulacionDetalleResponse } from "../Dto/postulacionDetalleResponse.js";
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
                pais: colectivoCreado.pais.nombre,
                provincia: colectivoCreado.provincia.nombre,
                ciudad: colectivoCreado.ciudad,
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
            const postulaciones = await this.colectivoService.obtenerPostulaciones(req.params.id);
            res.status(200).json({ data: postulaciones.map(aPostulacionDetalleResponse) })
        } catch(error) {
            return next(error);
        }
    }

    desanotarColaborador = async (req, res, next) => {
        try {
            const bajaColaboradorRequest = new BajaColaboradorRequest(req.body ?? {});
            const resultado = await this.colectivoService.desanotarColaborador(bajaColaboradorRequest);

            res.status(200).json({resultado})
        } catch(error) {
            return next(error);
        }
    }
}
