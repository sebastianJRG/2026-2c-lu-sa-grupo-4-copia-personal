import { CrearHabilidadRequest } from "../Dto/crearHabilidadRequest.js";

export class HabilidadController {

    constructor(habilidadService) {
        this.habilidadService = habilidadService;
    }

    crearHabilidad = (req, res) => {
        let habilidad;
        try {
            habilidad = new CrearHabilidadRequest(req.body ?? {});
        } catch (error) {
            return res.status(400).json({ error: error.message });
        }

        try {
            const habilidadCreada = this.habilidadService.crear(habilidad);

            return res.status(201).json({
                id: habilidadCreada.id,
                titulo: habilidadCreada.titulo,
                codigo: habilidadCreada.codigo,
                descripcion: habilidadCreada.descripcion,
            });
        } catch (error) {
            return res.status(400).json({ error: error.message });
        }
    }

    obtenerHabilidades = (req, res) => {
        res.status(200).json({
            data: this.habilidadService.obtenerHabilidades()
        })
    }
}
