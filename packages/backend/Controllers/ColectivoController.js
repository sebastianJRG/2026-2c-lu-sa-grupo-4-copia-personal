import { CrearColectivoRequest } from "../Dto/crearColectivoRequest.js";
import { ActualizarColectivoRequest } from "../Dto/actualizarColectivoRequest.js";
import { aColectivoResponse } from "../Dto/colectivoResponse.js";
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

            const colectivoCreado = await this.colectivoService.crear(colectivo, req.usuario.id);

            return res.status(201).json(aColectivoResponse(colectivoCreado));
        } catch (error) {
            return next(error)
        }
    }

    actualizarColectivo = async (req, res, next) => {
        try {
            const request = new ActualizarColectivoRequest(req.body ?? {});
            const colectivo = await this.colectivoService.actualizar(req.params.id, request);
            return res.status(200).json(aColectivoResponse(colectivo));
        } catch (error) {
            return next(error);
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
            const resultado = await this.colectivoService.desanotarColaborador(bajaColaboradorRequest, req.usuario.perfilId);

            res.status(200).json({resultado})
        } catch(error) {
            return next(error);
        }
    }
}
