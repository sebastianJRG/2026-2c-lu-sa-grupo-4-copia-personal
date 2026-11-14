import { CrearPersonaColaboradoraRequest } from "../Dto/crearPersonaColaboradoraRequest.js";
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

            return res.status(201).json({
                id: colaboradorCreado.id,
                nombreFantasia: colaboradorCreado.nombreFantasia,
                nombre: colaboradorCreado.nombre,
                apellido: colaboradorCreado.apellido,
                pronombres: colaboradorCreado.pronombres,
                presentacion: colaboradorCreado.presentacion,
                aceptaMensajeriaInterna: colaboradorCreado.aceptaMensajeriaInterna,
                cuentas: colaboradorCreado.cuentas.map((cuenta) => ({
                    nombreUsuario: cuenta.nombreUsuario,
                    tipoCuenta: cuenta.tipoCuenta,
                })),
                habilidades: colaboradorCreado.habilidades.map((habilidad) => ({
                    id: habilidad.id,
                    titulo: habilidad.titulo,
                    codigo: habilidad.codigo,
                })),
            });
        } catch (error) {
            return next(error)
        }
    }

    obtenerPersonasColaboradoras = async (req, res, next) => {
        try {
            const colaboradores =
                await this.personaColaboradoraService.obtenerPersonasColaboradoras();

            const data = colaboradores.map((colaborador) => ({
                id: colaborador.id,
                nombreFantasia: colaborador.nombreFantasia,
                nombre: colaborador.nombre,
                apellido: colaborador.apellido,
                pronombres: colaborador.pronombres,
                presentacion: colaborador.presentacion,
                aceptaMensajeriaInterna: colaborador.aceptaMensajeriaInterna,

                cuentas: colaborador.cuentas.map((cuenta) => ({
                    nombreUsuario: cuenta.nombreUsuario,
                    tipoCuenta: cuenta.tipoCuenta,
                })),

                habilidades: colaborador.habilidades.map((habilidad) => ({
                    id: habilidad.id,
                    titulo: habilidad.titulo,
                    codigo: habilidad.codigo,
                })),
            }));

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
