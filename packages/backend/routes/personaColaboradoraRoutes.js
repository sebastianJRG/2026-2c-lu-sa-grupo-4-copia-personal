import { Router } from "express";
import { autenticar } from "../middlewares/autenticar.js";
import { autorizarRoles } from "../middlewares/autorizarRoles.js";
import { autorizarPropietario } from "../middlewares/autorizarPropietario.js";
import { ROLES } from "../Models/rol.js";

/**
 * @swagger
 * /persona-colaboradora:
 *   get:
 *     summary: Obtiene todas las personas colaboradoras
 *     tags: [Personas Colaboradoras]
 *     responses:
 *       200:
 *         description: Listado de personas colaboradoras
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/PersonaColaboradora'
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *   post:
 *     summary: Crea una nueva persona colaboradora
 *     tags: [Personas Colaboradoras]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CrearPersonaColaboradoraRequest'
 *     responses:
 *       201:
 *         description: Persona colaboradora creada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PersonaColaboradoraPropia'
 *       400:
 *         description: Datos inválidos (sin nombre de fantasía ni nombre completo, campos con formato incorrecto, etc.)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
/**
 * @swagger
 * /persona-colaboradora/{id}:
 *   patch:
 *     summary: Actualiza parcialmente el perfil de una persona colaboradora
 *     tags: [Personas Colaboradoras]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Id de la persona colaboradora
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ActualizarPersonaColaboradoraRequest'
 *     responses:
 *       200:
 *         description: Persona colaboradora actualizada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PersonaColaboradoraPropia'
 *       400:
 *         description: Datos inválidos, body vacío o la persona queda sin nombre de fantasía ni nombre completo
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: No existe la persona colaboradora o alguna de las habilidades
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: El usuario no tiene rol PERSONA_COLABORADORA, o intenta modificar el perfil de otra persona
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
/**
 * @swagger
 * /persona-colaboradora/{id}/proyectos-compatibles:
 *   get:
 *     summary: Busca proyectos que encajan con las habilidades de una persona colaboradora
 *     description: Devuelve los proyectos no cerrados con al menos un perfil cuyas habilidades requeridas tiene la persona, indicando qué perfiles son compatibles.
 *     tags: [Personas Colaboradoras]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Id de la persona colaboradora
 *     responses:
 *       200:
 *         description: Proyectos compatibles
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/ProyectoCompatible'
 *       401:
 *         description: Falta el token o no es válido
 *       403:
 *         description: El usuario no es una persona colaboradora o el id no es el suyo
 *       404:
 *         description: No existe la persona colaboradora
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
/**
 * @swagger
 * /persona-colaboradora/{id}:
 *   get:
 *     summary: Obtiene los datos públicos de una persona colaboradora
 *     description: No incluye los medios de contacto; para eso ver /persona-colaboradora/{id}/contacto.
 *     tags: [Personas Colaboradoras]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Id de la persona colaboradora
 *     responses:
 *       200:
 *         description: Datos públicos de la persona colaboradora
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/PersonaColaboradora'
 *       401:
 *         description: Falta el token o no es válido
 *       404:
 *         description: No existe la persona colaboradora
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
/**
 * @swagger
 * /persona-colaboradora/{id}/contacto:
 *   get:
 *     summary: Obtiene los medios de contacto de una persona colaboradora
 *     description: >
 *       Solo accesible para un colectivo que tenga al menos una postulación ACEPTADA de la persona (requisito 3j).
 *       Mientras no haya autenticación, el colectivo que consulta se indica con el query param colectivoId.
 *     tags: [Personas Colaboradoras]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Id de la persona colaboradora
 *       - in: query
 *         name: colectivoId
 *         required: true
 *         schema:
 *           type: string
 *         description: Id del colectivo que consulta
 *     responses:
 *       200:
 *         description: Medios de contacto de la persona
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/MedioContacto'
 *       400:
 *         description: Falta colectivoId
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       401:
 *         description: Falta el token o no es válido
 *       403:
 *         description: El usuario no es un colectivo, colectivoId no es el suyo o el colectivo no tiene una postulación aceptada de esta persona
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: No existe la persona colaboradora o el colectivo
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
export function personaColaboradoraRoutes(personaColaboradoraController) {
  const router = Router();

  router.route("/")
    .get(autenticar, (req, res, next) => personaColaboradoraController.obtenerPersonasColaboradoras(req, res, next))
    .post(
      autenticar,
      autorizarRoles(ROLES.PERSONA_COLABORADORA),
      (req, res, next) => personaColaboradoraController.crearPersonaColaboradora(req, res, next)
    );

  // "/baja-postulacion" tiene que registrarse antes que "/:id": Express matchea
  // por orden de registro, y "/:id" (un solo segmento, igual que "baja-postulacion")
  // la taparía, cayendo en autorizarPropietario con id="baja-postulacion" en vez
  // de llegar nunca al controller real.
  router.route("/baja-postulacion")
    .patch(
      autenticar,
      autorizarRoles(ROLES.PERSONA_COLABORADORA),
      (req, res, next) => personaColaboradoraController.desanotarPostulacion(req, res, next)
    )

  router.route("/:id")
    .get(
      autenticar,
      autorizarRoles(ROLES.COLECTIVO, ROLES.PERSONA_COLABORADORA),
      (req, res, next) => personaColaboradoraController.obtenerPersonaColaboradora(req, res, next)
    )
    .patch(
      autenticar,
      autorizarRoles(ROLES.PERSONA_COLABORADORA),
      autorizarPropietario((req) => req.params.id),
      (req, res, next) => personaColaboradoraController.actualizarPersonaColaboradora(req, res, next)
    )

  router.route("/:id/contacto")
    .get(
      autenticar,
      autorizarRoles(ROLES.COLECTIVO),
      autorizarPropietario((req) => req.query.colectivoId),
      (req, res, next) => personaColaboradoraController.obtenerContacto(req, res, next)
    )

  router.route("/:id/proyectos-compatibles")
    .get(
      autenticar,
      autorizarRoles(ROLES.PERSONA_COLABORADORA),
      autorizarPropietario((req) => req.params.id),
      (req, res, next) => personaColaboradoraController.obtenerProyectosCompatibles(req, res, next)
    )

  return router;
}
