import { Router } from "express";
import { autenticar } from "../middlewares/autenticar.js";
import { autorizarRoles } from "../middlewares/autorizarRoles.js";
import { autorizarPropioPerfil } from "../middlewares/autorizarPropioPerfil.js";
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
 *       403:
 *         description: Solo un usuario con rol PERSONA_COLABORADORA puede realizar esta acción
 *       404:
 *         description: No existe la persona colaboradora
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

  router.route("/:id")
    .patch(
      autenticar,
      autorizarRoles(ROLES.PERSONA_COLABORADORA),
      autorizarPropioPerfil,
      (req, res, next) => personaColaboradoraController.actualizarPersonaColaboradora(req, res, next)
    )

  router.route("/:id/proyectos-compatibles")
    .get(
      autenticar,
      autorizarRoles(ROLES.PERSONA_COLABORADORA),
      (req, res, next) => personaColaboradoraController.obtenerProyectosCompatibles(req, res, next)
    )

  router.route("/baja-postulacion")
    .patch(
      autenticar,
      autorizarRoles(ROLES.PERSONA_COLABORADORA),
      (req, res, next) => personaColaboradoraController.desanotarPostulacion(req, res, next)
    )

  return router;
}
