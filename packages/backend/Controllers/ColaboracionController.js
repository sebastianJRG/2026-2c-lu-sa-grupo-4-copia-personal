import { CrearColaboracionRequest } from "../Dto/crearColaboracionRequest.js";

export class ColaboracionController {

    constructor(colaboracionService) {
        this.colaboracionService = colaboracionService;
    }

    crearColaboracion = (req, res) => {
        let colaboracion;
        try {
            colaboracion = new CrearColaboracionRequest(req.body ?? {});
        } catch (error) {
            return res.status(400).json({ error: error.message });
        }

        try {
            const colaboracionCreada = this.colaboracionService.crear(colaboracion);

            
            return res.status(201).json({
                id: colaboracionCreada.id,
                fechaInscripcion: colaboracionCreada.fechaInscripcion,
                personaColaboradoraId: colaboracionCreada.personaColaboradoraId,
                proyectoId: colaboracionCreada.proyectoId,
            });
        } catch (error) {
            return res.status(400).json({ error: error.message });
        }
    }

    obtenerColaboraciones = (req, res) => {
        res.status(200).json({
            data: this.colaboracionService.obtenerColaboraciones()
        })
    }
}
