import { Router } from "express";

/**
 * @swagger
 * /pais:
 *   get:
 *     summary: Obtiene todos los países
 *     tags: [Paises]
 *     security: []
 *     responses:
 *       200:
 *         description: Listado de países
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Pais'
 *       500:
 *         description: Error interno del servidor
 *   post:
 *     summary: Crea un nuevo país
 *     tags: [Paises]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CrearPaisRequest'
 *     responses:
 *       201:
 *         description: País creado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Pais'
 *       400:
 *         description: Datos inválidos
 *       409:
 *         description: El país ya existe
 *       500:
 *         description: Error interno del servidor
 */
export function paisRoutes(paisController) {
    const router = Router();

    router.route("/")
        .get((req, res, next) => paisController.obtenerPaises(req, res, next))
        .post((req, res, next) => paisController.crearPais(req, res, next));

    return router;
}