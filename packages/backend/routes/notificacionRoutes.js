import { Router } from "express";
import { autorizarRoles } from "../middlewares/autorizarRoles.js";
import { ROLES } from "../Models/rol.js";

/**
 * @swagger
 * /notificaciones:
 *   get:
 *     summary: Obtiene los mensajes internos recibidos por una persona o enviados por un colectivo
 *     description: >
 *       Indicá exactamente uno de los dos filtros: personaColaboradoraId (recibidas) o colectivoId (enviadas).
 *       Devuelve las notificaciones ordenadas de la más nueva a la más vieja.
 *     tags: [Notificaciones]
 *     parameters:
 *       - in: query
 *         name: personaColaboradoraId
 *         required: false
 *         schema:
 *           type: string
 *         description: Id de la persona colaboradora destinataria (mensajes recibidos)
 *       - in: query
 *         name: colectivoId
 *         required: false
 *         schema:
 *           type: string
 *         description: Id del colectivo remitente (mensajes enviados)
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
 *       400:
 *         description: Falta el filtro, o se indicaron los dos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Solo un usuario con rol PERSONA_COLABORADORA puede realizar esta acción
 *       404:
 *         description: No existe la persona colaboradora o el colectivo
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *   post:
 *     summary: Un colectivo contacta a una persona colaboradora mediante un mensaje interno
 *     description: Solo se envía si la persona aceptó ser contactada por mensajería interna.
 *     tags: [Notificaciones]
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
 *       403:
 *         description: Solo un usuario con rol COLECTIVO puede realizar esta acción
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
export function notificacionRoutes(notificacionController) {
  const router = Router();

  router.route("/")
    .get(autorizarRoles(ROLES.PERSONA_COLABORADORA), (req, res, next) => notificacionController.obtenerNotificaciones(req, res, next))
    .post(autorizarRoles(ROLES.COLECTIVO), (req, res, next) => notificacionController.enviarNotificacion(req, res, next))

  return router;
}
