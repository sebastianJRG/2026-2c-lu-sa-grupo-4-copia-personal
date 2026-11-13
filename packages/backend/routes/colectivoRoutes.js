import { Router } from "express";

/**
 * @swagger
 * /colectivo:
 *   get:
 *     summary: Obtiene todos los colectivos
 *     tags: [Colectivos]
 *     responses:
 *       200:
 *         description: Listado de colectivos
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Colectivo'
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *   post:
 *     summary: Crea un nuevo colectivo
 *     tags: [Colectivos]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CrearColectivoRequest'
 *     responses:
 *       201:
 *         description: Colectivo creado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Colectivo'
 *       400:
 *         description: Datos inválidos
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
export function colectivoRoutes(colectivoController) {
  const router = Router();

  router.route("/")
    .get((req, res, next) => colectivoController.obtenerColectivos(req, res, next))
    .post((req, res, next) => colectivoController.crearColectivo(req, res, next))

  router.route("/:id/postulaciones")
    .get((req, res, next) => colectivoController.obtenerPostulaciones(req, res, next))

  router.route("/baja-colaborador")
    .patch((req, res, next) => colectivoController.desanotarColaborador(req, res, next))

  return router;
}
