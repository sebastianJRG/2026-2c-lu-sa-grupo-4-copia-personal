import { CrearPerfilRequest } from "../Dto/crearPerfilRequest.js";
import { ActualizarPerfilRequest } from "../Dto/actualizarPerfilRequest.js";

export class PerfilController {

    constructor(perfilService) {
        this.perfilService = perfilService;
    }

    crearPerfil = async (req, res, next) => {
        let perfil

        try {
            perfil = new CrearPerfilRequest(req.body ?? {});

            const perfilCreado = await this.perfilService.crear(perfil);

            return res.status(201).json({
                id: perfilCreado.id,
                nombre: perfilCreado.nombre,
                descripcion: perfilCreado.descripcion,
                unidadCompromiso: perfilCreado.unidadCompromiso,
                cantidadHoras: perfilCreado.cantidadHoras,
                modalidadesColaboracion: perfilCreado.modalidadesColaboracion,
                habilidadesRequeridas: perfilCreado.habilidadesRequeridas.map((habilidad) => ({
                    id: habilidad.id,
                    titulo: habilidad.titulo,
                    codigo: habilidad.codigo,
                })),
                habilidadesOpcionales: perfilCreado.habilidadesOpcionales.map((habilidad) => ({
                    id: habilidad.id,
                    titulo: habilidad.titulo,
                    codigo: habilidad.codigo,
                }))
            })
        } catch (error) {
            return next(error)
        }
    }

    obtenerPerfiles = async (req, res, next) => {
        try {
            const perfiles = await this.perfilService.obtenerPerfiles();

            const data = perfiles.map((perfil) => ({
                id: perfil.id,
                nombre: perfil.nombre,
                descripcion: perfil.descripcion,
                unidadCompromiso: perfil.unidadCompromiso,
                cantidadHoras: perfil.cantidadHoras,
                modalidadesColaboracion: perfil.modalidadesColaboracion,
                habilidadesRequeridas: perfil.habilidadesRequeridas.map((habilidad) => ({
                    id: habilidad.id,
                    titulo: habilidad.titulo,
                    codigo: habilidad.codigo,
                })),
                habilidadesOpcionales: perfil.habilidadesOpcionales.map((habilidad) => ({
                    id: habilidad.id,
                    titulo: habilidad.titulo,
                    codigo: habilidad.codigo,
                }))
            }));

            return res.status(200).json({ data });
        } catch (error) {
            return next(error)
        }
    }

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
                habilidadesRequeridas: perfil.habilidadesRequeridas.map((habilidad) => ({
                    id: habilidad.id,
                    titulo: habilidad.titulo,
                    codigo: habilidad.codigo,
                })),
                habilidadesOpcionales: perfil.habilidadesOpcionales.map((habilidad) => ({
                    id: habilidad.id,
                    titulo: habilidad.titulo,
                    codigo: habilidad.codigo,
                }))
            })

        } catch (error) {
            return next(error);
        }
    }

    actualizarPerfil = async (req, res, next) => {
        try {
            const request = new ActualizarPerfilRequest(req.body ?? {});

            const perfil = await this.perfilService.actualizar(
                req.params.id,
                request
            );

            return res.status(201).json({
            id: perfil.id,
            nombre: perfil.nombre,
            descripcion: perfil.descripcion,
            unidadCompromiso: perfil.unidadCompromiso,
            cantidadHoras: perfil.cantidadHoras,
            modalidadesColaboracion: perfil.modalidadesColaboracion,
            habilidadesRequeridas: perfil.habilidadesRequeridas.map((habilidad) => ({
                id: habilidad.id,
                titulo: habilidad.titulo,
                codigo: habilidad.codigo,
            })),
            habilidadesOpcionales: perfil.habilidadesOpcionales.map((habilidad) => ({
                id: habilidad.id,
                titulo: habilidad.titulo,
                codigo: habilidad.codigo,
            }))
        })

        } catch (error) {
            return next(error);
        }
    }

    eliminarPerfil = async (req, res, next) => {
        try {
            await this.perfilService.eliminar(req.params.id);

            return res.status(204).send();

        } catch (error) {
            return next(error);
        }
    }  
}