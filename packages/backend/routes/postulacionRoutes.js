import { Router } from "express";
import { autorizarRoles } from "../middlewares/autorizarRoles.js";
import { ROLES } from "../Models/rol.js";
import { autorizarPropietario } from "../middlewares/autorizarPropietario.js";

/**
 * @swagger
 * /postulacion:
 *   get:
 *     summary: Obtiene postulaciones con su perfil y proyecto
 *     tags: [Postulaciones]
 *     parameters:
 *       - in: query
 *         name: personaColaboradoraId
 *         required: false
 *         schema:
 *           type: string
 *         description: Filtra las postulaciones de una persona colaboradora
 *     responses:
 *       200:
 *         description: Listado de postulaciones
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/PostulacionDetalle'
 *       401:
 *         description: Falta el token o no es válido
 *       403:
 *         description: El usuario no es una persona colaboradora o personaColaboradoraId no es el suyo
 */
/**
 * @swagger
 * /postulacion/{id}/estado:
 *   patch:
 *     summary: Acepta o rechaza una postulación
 *     description: >
 *       Para dar de baja ver PATCH /persona-colaboradora/baja-postulacion y PATCH /colectivo/baja-colaborador.
 *     tags: [Postulaciones]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ActualizarEstadoPostulacionRequest'
 *     responses:
 *       201:
 *         description: Postulación actualizada
 *       400:
 *         description: Estado inválido
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: No existe la postulación
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       409:
 *         description: Transición de estado no permitida o límite alcanzado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
export function postulacionRoutes(postulacionController) {
  const router = Router();

  router.route("/")
    .get(
      autorizarRoles(ROLES.PERSONA_COLABORADORA),
      autorizarPropietario((req) => req.query.personaColaboradoraId),
      (req, res, next) => postulacionController.obtenerPostulaciones(req, res, next)
    )
    .post(autorizarRoles(ROLES.PERSONA_COLABORADORA), (req, res, next) => postulacionController.crearPostulacion(req, res, next))

  router.route("/:id/estado")
    .patch(autorizarRoles(ROLES.COLECTIVO), (req, res, next) => postulacionController.actualizarEstadoPostulacion(req, res, next))

  return router;
}
