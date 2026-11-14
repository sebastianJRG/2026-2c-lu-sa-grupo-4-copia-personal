import { Router } from "express";

/**
 * @swagger
 * /habilidad:
 *   get:
 *     summary: Obtiene todas las habilidades
 *     tags: [Habilidades]
 *     security: []
 *     responses:
 *       200:
 *         description: Listado de habilidades
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Habilidad'
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *   post:
 *     summary: Crea una nueva habilidad
 *     tags: [Habilidades]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CrearHabilidadRequest'
 *     responses:
 *       201:
 *         description: Habilidad creada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Habilidad'
 *       400:
 *         description: Datos inválidos, o ya existe una habilidad con ese código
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
export function habilidadRoutes(habilidadController) {
  const router = Router();

  router.route("/")
    .get((req, res, next) => habilidadController.obtenerHabilidades(req, res, next))
    .post((req, res, next) => habilidadController.crearHabilidad(req, res, next))

  return router;
}
