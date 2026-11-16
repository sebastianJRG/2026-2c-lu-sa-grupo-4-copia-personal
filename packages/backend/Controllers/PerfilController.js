import { ActualizarPerfilRequest } from "../Dto/actualizarPerfilRequest.js";
import { CrearPerfilRequest } from "../Dto/crearPerfilRequest.js";

export class PerfilController {
    constructor(perfilService) {
        this.perfilService = perfilService;
    }

    crearPerfil = async (req, res, next) => {
        let perfil;

        try {
            perfil = new CrearPerfilRequest(req.body ?? {});

            const perfilCreado = await this.perfilService.crear(perfil, req.usuario.perfilId);

            return res.status(201).json({
                id: perfilCreado.id,
                nombre: perfilCreado.nombre,
                descripcion: perfilCreado.descripcion,
                unidadCompromiso: perfilCreado.unidadCompromiso,
                cantidadHoras: perfilCreado.cantidadHoras,
                modalidadesColaboracion: perfilCreado.modalidadesColaboracion,
                habilidadesRequeridas: perfilCreado.habilidadesRequeridas.map(habilidad => ({
                    id: habilidad.id,
                    titulo: habilidad.titulo,
                    codigo: habilidad.codigo,
                })),
                habilidadesOpcionales: perfilCreado.habilidadesOpcionales.map(habilidad => ({
                    id: habilidad.id,
                    titulo: habilidad.titulo,
                    codigo: habilidad.codigo,
                })),
                limiteColaboraciones: perfilCreado.limiteColaboraciones,
            });
        } catch (error) {
            return next(error);
        }
    };

    obtenerPerfiles = async (req, res, next) => {
        try {
            const perfiles = await this.perfilService.obtenerPerfiles();

            const data = perfiles.map(perfil => ({
                id: perfil.id,
                nombre: perfil.nombre,
                descripcion: perfil.descripcion,
                unidadCompromiso: perfil.unidadCompromiso,
                cantidadHoras: perfil.cantidadHoras,
                modalidadesColaboracion: perfil.modalidadesColaboracion,
                habilidadesRequeridas: perfil.habilidadesRequeridas.map(habilidad => ({
                    id: habilidad.id,
                    titulo: habilidad.titulo,
                    codigo: habilidad.codigo,
                })),
                habilidadesOpcionales: perfil.habilidadesOpcionales.map(habilidad => ({
                    id: habilidad.id,
                    titulo: habilidad.titulo,
                    codigo: habilidad.codigo,
                })),
                limiteColaboraciones: perfil.limiteColaboraciones,
                proyectoId: perfil.proyectoId ?? null,
                colectivo: perfil.colectivo ?? null,
            }));

            return res.status(200).json({ data });
        } catch (error) {
            return next(error);
        }
    };

    obtenerPerfilPorId = async (req, res, next) => {
        try {
            const perfil = await this.perfilService.obtenerPorId(req.params.id);

            return res.status(201).json({
                id: perfil.id,
                nombre: perfil.nombre,
                descripcion: perfil.descripcion,
                unidadCompromiso: perfil.unidadCompromiso,
                cantidadHoras: perfil.cantidadHoras,
                modalidadesColaboracion: perfil.modalidadesColaboracion,
                habilidadesRequeridas: perfil.habilidadesRequeridas.map(habilidad => ({
                    id: habilidad.id,
                    titulo: habilidad.titulo,
                    codigo: habilidad.codigo,
                })),
                habilidadesOpcionales: perfil.habilidadesOpcionales.map(habilidad => ({
                    id: habilidad.id,
                    titulo: habilidad.titulo,
                    codigo: habilidad.codigo,
                })),
                limiteColaboraciones: perfil.limiteColaboraciones,
            });
        } catch (error) {
            return next(error);
        }
    };

    actualizarPerfil = async (req, res, next) => {
        try {
            const request = new ActualizarPerfilRequest(req.body ?? {});

            const perfil = await this.perfilService.actualizar(req.params.id, request, req.usuario.perfilId);

            return res.status(201).json({
                id: perfil.id,
                nombre: perfil.nombre,
                descripcion: perfil.descripcion,
                unidadCompromiso: perfil.unidadCompromiso,
                cantidadHoras: perfil.cantidadHoras,
                modalidadesColaboracion: perfil.modalidadesColaboracion,
                habilidadesRequeridas: perfil.habilidadesRequeridas.map(habilidad => ({
                    id: habilidad.id,
                    titulo: habilidad.titulo,
                    codigo: habilidad.codigo,
                })),
                habilidadesOpcionales: perfil.habilidadesOpcionales.map(habilidad => ({
                    id: habilidad.id,
                    titulo: habilidad.titulo,
                    codigo: habilidad.codigo,
                })),
                limiteColaboraciones: perfil.limiteColaboraciones,
            });
        } catch (error) {
            return next(error);
        }
    };

    eliminarPerfil = async (req, res, next) => {
        try {
            await this.perfilService.eliminar(req.params.id, req.usuario.perfilId);

            return res.status(204).send();
        } catch (error) {
            return next(error);
        }
    };

    obtenerColaboradoresCompatibles = async (req, res, next) => {
        try {
            const colaboradores = await this.perfilService.obtenerColaboradoresCompatibles(req.params.id);

            const data = colaboradores.map(persona => ({
                id: persona.id,
                nombreFantasia: persona.nombreFantasia,
                nombre: persona.nombre,
                apellido: persona.apellido,
                pronombres: persona.pronombres,
                presentacion: persona.presentacion,
                aceptaMensajeriaInterna: persona.puedeSerContactada(),
                habilidades: persona.habilidades.map(habilidad => ({
                    id: habilidad.id,
                    titulo: habilidad.titulo,
                    codigo: habilidad.codigo,
                })),
            }));

            return res.status(200).json({ data });
        } catch (error) {
            return next(error);
        }
    };
}
