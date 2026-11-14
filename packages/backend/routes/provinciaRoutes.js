import { Router } from "express";

/**
 * @swagger
 * /provincia:
 *   get:
 *     summary: Obtiene todas las provincias
 *     tags: [Provincias]
 *     security: []
 *     responses:
 *       200:
 *         description: Listado de provincias
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Provincia'
 *       500:
 *         description: Error interno del servidor
 *   post:
 *     summary: Crea una nueva provincia
 *     tags: [Provincias]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CrearProvinciaRequest'
 *     responses:
 *       201:
 *         description: Provincia creada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Provincia'
 *       400:
 *         description: Datos inválidos
 *       409:
 *         description: La provincia ya existe
 *       500:
 *         description: Error interno del servidor
 */
export function provinciaRoutes(provinciaController) {
    const router = Router();

    router.route("/")
        .get((req, res, next) => provinciaController.obtenerProvincias(req, res, next))
        .post((req, res, next) => provinciaController.crearProvincia(req, res, next));

    return router;
}