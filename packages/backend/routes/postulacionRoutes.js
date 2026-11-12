import { Router } from "express";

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
 */
/**
 * @swagger
 * /postulacion/{id}/estado:
 *   patch:
 *     summary: Cambia el estado de una postulación (aceptar, rechazar o dar de baja)
 *     description: >
 *       Para BAJA se indica origenBaja. La persona colaboradora puede darse de baja de una postulación
 *       PENDIENTE o ACEPTADA; el colectivo solo puede desasociar una ACEPTADA.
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
 *         description: Datos inválidos (estado u origenBaja)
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
    .get((req, res, next) => postulacionController.obtenerPostulaciones(req, res, next))
    .post((req, res, next) => postulacionController.crearPostulacion(req, res, next))

  router.route("/:id/estado")
    .patch((req, res, next) => postulacionController.actualizarEstadoPostulacion(req, res, next))

  return router;
}
