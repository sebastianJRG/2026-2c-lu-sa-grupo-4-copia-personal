import { Router } from "express";

/**
 * @swagger
 * /proyecto:
 *   get:
 *     summary: Obtiene todos los proyectos
 *     tags: [Proyectos]
 *     responses:
 *       200:
 *         description: Listado de proyectos
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Proyecto'
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *   post:
 *     summary: Crea un nuevo proyecto
 *     tags: [Proyectos]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CrearProyectoRequest'
 *     responses:
 *       201:
 *         description: Proyecto creado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Proyecto'
 *       400:
 *         description: Datos inválidos (colectivo/habilidad inexistente, campos faltantes, etc.)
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
export function proyectoRoutes(proyectoController) {
  const router = Router();

  router.route("/")
    .get((req, res, next) => proyectoController.obtenerProyectos(req, res, next))
    .post((req, res, next) => proyectoController.crearProyecto(req, res, next))

  router.route("/:id/cierre")
    .patch((req, res, next) => proyectoController.cerrarProyecto(req, res, next))

  return router;
}
