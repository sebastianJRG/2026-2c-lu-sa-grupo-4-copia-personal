import { CrearPerfilRequest } from "../Dto/crearPerfilRequest.js";

export class PerfilController {

    constructor(perfilService) {
        this.perfilService = perfilService;
    }

    crearPerfil = (req, res, next) => {
        let perfil

        try {
            perfil = new CrearPerfilRequest(req.body ?? {});

            const perfilCreado = this.perfilService.crear(perfil);

            return res.status(201).json({
                id: perfilCreado.id,
                nombre: perfilCreado.titulo,
                descripcion: perfilCreado.descripcion,
                unidadCompromiso: perfilCreado.unidadCompromiso,
                cantidadHoras: perfilCreado.cantidadHoras,
                modalidadesColaboracion: perfilCreado.modalidadesColaboracion,
                habilidadesRequeridas: perfilCreado.habilidadesRequerdidas,
                habilidadesOpcionales: perfilCreado.habilidadesOpcionales
            })
        } catch (error) {
            return next(error)
        }
    }

    obtenerPerfiles = (req, res, next) => {
        try {
            const perfiles = this.perfilService.obtenerPerfiles();

            const data = perfiles.map((perfil) => ({
                id: perfil.id,
                nombre: perfil.titulo,
                descripcion: perfil.descripcion,
                unidadCompromiso: perfil.unidadCompromiso,
                cantidadHoras: perfil.cantidadHoras,
                modalidadesColaboracion: perfil.modalidadesColaboracion,
                habilidadesRequeridasIds: perfil.habilidadesRequerdidasIds,
                habilidadesOpcionales: perfil.habilidadesOpcionales
            }));

            return res.status(200).json({ data });
        } catch (error) {
            return next(error)
        }
    }
}