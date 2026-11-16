import { CrearPersonaColaboradoraRequest } from "../Dto/crearPersonaColaboradoraRequest.js";
import { ActualizarPersonaColaboradoraRequest } from "../Dto/actualizarPersonaColaboradoraRequest.js";
import { aPersonaColaboradoraPropia, aPersonaColaboradoraPublica } from "../Dto/personaColaboradoraResponse.js";
import { AppError, ForbiddenError } from "../errors/AppError.js";
import { BajaPostulacionRequest } from "../Dto/bajaPostulacionRequest.js";

function aHabilidadResumen(habilidad) {
    return { id: habilidad.id, titulo: habilidad.titulo, codigo: habilidad.codigo };
}

export class PersonaColaboradoraController {

    constructor(personaColaboradoraService) {
        this.personaColaboradoraService = personaColaboradoraService;
    }

    crearPersonaColaboradora = async (req, res, next) => {
        try {
            const colaborador = new CrearPersonaColaboradoraRequest(req.body ?? {});
            const colaboradorCreado = await this.personaColaboradoraService.crear(colaborador, req.usuario.id);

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
            const colaboradores = await this.personaColaboradoraService.obtenerPersonasColaboradoras();
            const data = colaboradores.map(aPersonaColaboradoraPublica);

            return res.status(200).json({ data });
        } catch (error) {
            return next(error);
        }
    }

    obtenerPersonaColaboradora = async (req, res, next) => {
        try {
            const persona = await this.personaColaboradoraService.obtenerPorId(req.params.id);
            return res.status(200).json(aPersonaColaboradoraPublica(persona));
        } catch (error) {
            return next(error);
        }
    }

    obtenerContacto = async (req, res, next) => {
        try {
            const mediosContacto = await this.personaColaboradoraService.obtenerContacto(
                req.params.id,
                req.query.colectivoId,
            );
            return res.status(200).json({
                data: mediosContacto.map((medio) => ({ tipo: medio.tipo, valor: medio.valor })),
            });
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
                busquedaAbierta: proyecto.busquedaAbierta,
                busquedaAbiertaHasta: proyecto.busquedaAbiertaHasta ?? null,
                colectivo: {
                    id: proyecto.colectivo.id,
                    nombre: proyecto.colectivo.nombre,
                    ciudad: proyecto.colectivo.ciudad ?? null,
                    provincia: proyecto.colectivo.provincia?.nombre ?? null,
                    pais: proyecto.colectivo.pais?.nombre ?? null,
                },
                perfilesCompatibles: perfilesCompatibles.map((perfil) => ({
                    id: perfil.id,
                    nombre: perfil.nombre,
                    descripcion: perfil.descripcion,
                    unidadCompromiso: perfil.unidadCompromiso,
                    cantidadHoras: perfil.cantidadHoras,
                    modalidadesColaboracion: perfil.modalidadesColaboracion,
                    habilidadesRequeridas: (perfil.habilidadesRequeridas ?? []).map(aHabilidadResumen),
                    habilidadesOpcionales: (perfil.habilidadesOpcionales ?? []).map(aHabilidadResumen),
                })),
            }));

            return res.status(200).json({ data });
        } catch (error) {
            return next(error)
        }
    }

    desanotarPostulacion = async (req, res, next) => {
        try {
            if (!req.usuario || !req.usuario.perfilId) {
                return next(new ForbiddenError("No se pudo identificar a la persona colaboradora autenticada"));
            }

            const bajaPostulacionRequest = new BajaPostulacionRequest(req.body ?? {});

            // La persona colaboradora se infiere del JWT, nunca del body.
            // Esto evita que un usuario autenticado cancele postulaciones ajenas.
            bajaPostulacionRequest.personaColaboradoraId = req.usuario.perfilId;

            const resultado = await this.personaColaboradoraService.desanotarPostulacion(bajaPostulacionRequest);

            res.status(200).json({resultado});
        } catch (error) {
            return next(error);
        }
    }
}
