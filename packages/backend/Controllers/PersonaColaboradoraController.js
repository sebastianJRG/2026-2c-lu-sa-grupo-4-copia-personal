import { CrearPersonaColaboradoraRequest } from "../Dto/crearPersonaColaboradoraRequest.js";
import { ActualizarPersonaColaboradoraRequest } from "../Dto/actualizarPersonaColaboradoraRequest.js";
import { aPersonaColaboradoraPropia, aPersonaColaboradoraPublica } from "../Dto/personaColaboradoraResponse.js";
import { AppError } from "../errors/AppError.js";
import { BajaPostulacionRequest } from "../Dto/bajaPostulacionRequest.js";

export class PersonaColaboradoraController {

    constructor(personaColaboradoraService) {
        this.personaColaboradoraService = personaColaboradoraService;
    }

    crearPersonaColaboradora = async (req, res, next) => {
        let colaborador;
        try {
            colaborador = new CrearPersonaColaboradoraRequest(req.body ?? {});

            const colaboradorCreado = await this.personaColaboradoraService.crear(colaborador);

            return res.status(201).json(aPersonaColaboradoraPropia(colaboradorCreado));
        } catch (error) {
            return next(error)
        }
    }

    actualizarPersonaColaboradora = async (req, res, next) => {
        try {
            const request = new ActualizarPersonaColaboradoraRequest(req.body ?? {});
            const persona = await this.personaColaboradoraService.actualizar(req.params.id, request);
            return res.status(200).json(aPersonaColaboradoraPropia(persona));
        } catch (error) {
            return next(error);
        }
    }

    obtenerPersonasColaboradoras = async (req, res, next) => {
        try {
            const colaboradores =
                await this.personaColaboradoraService.obtenerPersonasColaboradoras();

            const data = colaboradores.map(aPersonaColaboradoraPublica);

            return res.status(200).json({ data });

        } catch (error) {
            return next(error);
        }
    }

    obtenerProyectosCompatibles = async (req, res, next) => {
        try {
            const resultados = await this.personaColaboradoraService.obtenerProyectosCompatibles(req.params.id);

            const data = resultados.map(({ proyecto, perfilesCompatibles }) => ({
                id: proyecto.id,
                titulo: proyecto.titulo,
                descripcion: proyecto.descripcion,
                estado: proyecto.estado,
                colectivo: { id: proyecto.colectivo.id, nombre: proyecto.colectivo.nombre },
                perfilesCompatibles: perfilesCompatibles.map((perfil) => ({
                    id: perfil.id,
                    nombre: perfil.nombre,
                    descripcion: perfil.descripcion,
                    unidadCompromiso: perfil.unidadCompromiso,
                    cantidadHoras: perfil.cantidadHoras,
                    modalidadesColaboracion: perfil.modalidadesColaboracion,
                })),
            }));

            return res.status(200).json({ data });
        } catch (error) {
            return next(error)
        }
    }

    desanotarPostulacion = async (req, res, next) => {
        try {
            const bajaPostulacionRequest = new BajaPostulacionRequest(req.body ?? {})
            const resultado = await this.personaColaboradoraService.desanotarPostulacion(bajaPostulacionRequest);

            res.status(200).json({resultado});
        } catch (error) {
            return next(error);
        }
    }
}
