import { CrearHabilidadRequest } from "../Dto/crearHabilidadRequest.js";
import { AppError } from "../errors/AppError.js";

export class HabilidadController {

    constructor(habilidadService) {
        this.habilidadService = habilidadService;
    }

    crearHabilidad = async (req, res, next) => {
        let habilidad;
        try {
            habilidad = new CrearHabilidadRequest(req.body ?? {});

            const habilidadCreada = await this.habilidadService.crear(habilidad);

            return res.status(201).json({
                id: habilidadCreada.id,
                titulo: habilidadCreada.titulo,
                codigo: habilidadCreada.codigo,
                descripcion: habilidadCreada.descripcion,
            });
        } catch (error) {
            return next(error)
        }
    }

    obtenerHabilidades = async (req, res, next) => {
        try {
            res.status(200).json({
                data: await this.habilidadService.obtenerHabilidades()
            })
        } catch (error) {
            return next(error)
        }
    }
}
