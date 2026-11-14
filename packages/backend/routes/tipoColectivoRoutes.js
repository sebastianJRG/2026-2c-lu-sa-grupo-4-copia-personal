import { Router } from "express";

/**
 * @swagger
 * /tipo-colectivo:
 *   get:
 *     summary: Obtiene todos los tipos de colectivo
 *     tags: [TiposColectivo]
 *     security: []
 *     responses:
 *       200:
 *         description: Listado de tipos de colectivo
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/TipoColectivo'
 *       500:
 *         description: Error interno del servidor
 *   post:
 *     summary: Crea un nuevo tipo de colectivo
 *     tags: [TiposColectivo]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CrearTipoColectivoRequest'
 *     responses:
 *       201:
 *         description: Tipo de colectivo creado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/TipoColectivo'
 *       400:
 *         description: Datos inválidos
 *       409:
 *         description: El tipo de colectivo ya existe
 *       500:
 *         description: Error interno del servidor
 */
export function tipoColectivoRoutes(tipoColectivoController) {
    const router = Router();

    router.route("/")
        .get((req, res, next) => tipoColectivoController.obtenerTipoColectivos(req, res, next))
        .post((req, res, next) => tipoColectivoController.crearTipoColectivo(req, res, next));

    return router;
}