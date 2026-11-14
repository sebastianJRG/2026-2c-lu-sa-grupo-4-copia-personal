import { Router } from "express";
import { autorizarRoles } from "../middlewares/autorizarRoles.js";
import { ROLES } from "../Models/rol.js";

/**
 * @swagger
 * /colaboracion:
 *   post:
 *     summary: Inscribe a una persona colaboradora en un proyecto
 *     tags: [Colaboraciones]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CrearColaboracionRequest'
 *     responses:
 *       201:
 *         description: Colaboración creada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Colaboracion'
 *       400:
 *         description: Datos inválidos (persona/proyecto inexistente, sin habilidad requerida, etc.)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: Solo un usuario con rol COLECTIVO puede realizar esta acción
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *   get:
 *     summary: Obtiene todas las colaboraciones
 *     tags: [Colaboraciones]
 *     responses:
 *       200:
 *         description: Listado de colaboraciones
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Colaboracion'
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
export function colaboracionRoutes(colaboracionController) {
  const router = Router();

  router.route("/")
    .get((req, res, next) => colaboracionController.obtenerColaboraciones(req, res, next))
    .post(autorizarRoles(ROLES.COLECTIVO), (req, res, next) => colaboracionController.crearColaboracion(req, res, next))

  return router;
}
