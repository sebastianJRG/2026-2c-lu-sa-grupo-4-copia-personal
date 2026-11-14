import { CrearPersonaColaboradoraRequest } from "../Dto/crearPersonaColaboradoraRequest.js";
import { AppError } from "../errors/AppError.js";
import { BajaPostulacionRequest } from "../Dto/bajaPostulacionRequest.js";

function aRespuestaPublica(persona) {
    return {
        id: persona.id,
        nombreFantasia: persona.nombreFantasia,
        nombre: persona.nombre,
        apellido: persona.apellido,
        pronombres: persona.pronombres,
        presentacion: persona.presentacion,
        aceptaMensajeriaInterna: persona.aceptaMensajeriaInterna,
        cuentas: persona.cuentas.map((cuenta) => ({
            nombreUsuario: cuenta.nombreUsuario,
            tipoCuenta: cuenta.tipoCuenta,
        })),
        habilidades: persona.habilidades.map((habilidad) => ({
            id: habilidad.id,
            titulo: habilidad.titulo,
            codigo: habilidad.codigo,
        })),
    };
}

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
            const colaboradorCreado = await this.personaColaboradoraService.crear(colaborador);
            return res.status(201).json(aRespuestaPublica(colaboradorCreado));
        } catch (error) {
            return next(error)
        }
    }

    obtenerPersonasColaboradoras = async (req, res, next) => {
        try {
            const colaboradores = await this.personaColaboradoraService.obtenerPersonasColaboradoras();
            return res.status(200).json({ data: colaboradores.map(aRespuestaPublica) });
        } catch (error) {
            return next(error);
        }
    }

    obtenerPersonaColaboradora = async (req, res, next) => {
        try {
            const persona = await this.personaColaboradoraService.obtenerPorId(req.params.id);
            return res.status(200).json(aRespuestaPublica(persona));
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
            const bajaPostulacionRequest = new BajaPostulacionRequest(req.body ?? {})
            const resultado = await this.personaColaboradoraService.desanotarPostulacion(bajaPostulacionRequest);

            res.status(200).json({resultado});
        } catch (error) {
            return next(error);
        }
    }
}
