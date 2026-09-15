import { CrearColectivoRequest } from "../Dto/crearColectivoRequest.js";
import { AppError } from "../errors/AppError.js";

export class ColectivoController {

    constructor(colectivoService) {
        this.colectivoService = colectivoService;
    }

    crearColectivo = (req, res) => {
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

            if(error instanceof AppError) {
                return res.status(error.status).json({
                    error: error.message,
                    timestamp: error.timestamp
                });
            }

            return res.status(500).json({ error: error.message });
        }
    }

    obtenerColectivos = (req, res) => {
        res.status(200).json({
            data: this.colectivoService.obtenerColectivos()
        })
    }
}
