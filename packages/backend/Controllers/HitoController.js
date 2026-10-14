import { CrearHitoRequest } from "../Dto/crearHitoRequest.js";
import { ActualizarHitoRequest } from "../Dto/actualizarHitoRequest.js";

export class HitoController {

    constructor(hitoService) {
        this.hitoService = hitoService;
    }

    crearHito = (req, res, next) => {
        try {
            const request = new CrearHitoRequest(req.body ?? {});

            const hitoCreado = this.hitoService.crear(request);

            return res.status(201).json({
                id: hitoCreado.id,
                fecha: hitoCreado.fecha,
                porcentajeConcrecion: hitoCreado.porcentajeConcrecion,
                descripcion: hitoCreado.descripcion,
                proyecto: {
                    id: hitoCreado.proyecto.id,
                    titulo: hitoCreado.proyecto.titulo
                }
            });

        } catch (error) {
            return next(error);
        }
    }

    obtenerHitos = (req, res, next) => {
        try {
            const hitos = this.hitoService.obtenerHitos();

            const data = hitos.map((hito) => ({
                id: hito.id,
                fecha: hito.fecha,
                porcentajeConcrecion: hito.porcentajeConcrecion,
                descripcion: hito.descripcion,
                proyecto: {
                    id: hito.proyecto.id,
                    titulo: hito.proyecto.titulo
                }
            }));

            return res.status(200).json({ data });

        } catch (error) {
            return next(error);
        }
    }

    obtenerHitoPorId = (req, res, next) => {
        try {
            const hito = this.hitoService.obtenerPorId(req.params.id);

            return res.status(200).json({
                id: hito.id,
                fecha: hito.fecha,
                porcentajeConcrecion: hito.porcentajeConcrecion,
                descripcion: hito.descripcion,
                proyecto: {
                    id: hito.proyecto.id,
                    titulo: hito.proyecto.titulo
                }
            });

        } catch (error) {
            return next(error);
        }
    }

    actualizarHito = (req, res, next) => {
        try {
            const request = new ActualizarHitoRequest(req.body ?? {});

            const hito = this.hitoService.actualizar(
                req.params.id,
                request
            );

            return res.status(200).json({
                id: hito.id,
                fecha: hito.fecha,
                porcentajeConcrecion: hito.porcentajeConcrecion,
                descripcion: hito.descripcion,
                proyecto: {
                    id: hito.proyecto.id,
                    titulo: hito.proyecto.titulo
                }
            });

        } catch (error) {
            return next(error);
        }
    }

    eliminarHito = (req, res, next) => {
        try {
            this.hitoService.eliminar(req.params.id);

            return res.status(204).send();

        } catch (error) {
            return next(error);
        }
    }
}