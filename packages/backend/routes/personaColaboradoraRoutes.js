import { Router } from "express";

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
 *               $ref: '#/components/schemas/PersonaColaboradora'
 *       400:
 *         description: Datos inválidos (habilidad inexistente, campos faltantes, etc.)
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
 *           type: integer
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
 *       404:
 *         description: No existe la persona colaboradora
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
/**
 * @swagger
 * /persona-colaboradora/{id}/notificaciones:
 *   get:
 *     summary: Obtiene los mensajes internos recibidos por una persona colaboradora
 *     tags: [Notificaciones]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Id de la persona colaboradora
 *     responses:
 *       200:
 *         description: Listado de notificaciones
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Notificacion'
 *       404:
 *         description: No existe la persona colaboradora
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *   post:
 *     summary: Un colectivo contacta a una persona colaboradora mediante un mensaje interno
 *     description: Solo se envía si la persona aceptó ser contactada por mensajería interna.
 *     tags: [Notificaciones]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Id de la persona colaboradora destinataria
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CrearNotificacionRequest'
 *     responses:
 *       201:
 *         description: Notificación enviada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Notificacion'
 *       400:
 *         description: Datos inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: No existe la persona colaboradora, el colectivo o el perfil
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       422:
 *         description: La persona no acepta ser contactada por mensajería interna
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
export function personaColaboradoraRoutes(personaColaboradoraController, notificacionController) {
  const router = Router();

  router.route("/")
    .get((req, res, next) => personaColaboradoraController.obtenerPersonasColaboradoras(req, res, next))
    .post((req, res, next) => personaColaboradoraController.crearPersonaColaboradora(req, res, next))

  router.route("/:id/proyectos-compatibles")
    .get((req, res, next) => personaColaboradoraController.obtenerProyectosCompatibles(req, res, next))

  router.route("/:id/notificaciones")
    .get((req, res, next) => notificacionController.obtenerNotificaciones(req, res, next))
    .post((req, res, next) => notificacionController.enviarNotificacion(req, res, next))

  return router;
}
