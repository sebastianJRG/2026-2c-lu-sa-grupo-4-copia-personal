import { Router } from "express";
import { autorizarRoles } from "../middlewares/autorizarRoles.js";
import { ROLES } from "../Models/rol.js";

/**
 * @swagger
 * /hito:
 *   get:
 *     summary: Obtiene todos los hitos
 *     tags: [Hitos]
 *     parameters:
 *       - in: query
 *         name: proyectoId
 *         required: false
 *         description: Filtra los hitos pertenecientes a un proyecto
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Listado de hitos
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Hito'
 *       500:
 *         description: Error interno del servidor
 *
 *   post:
 *     summary: Crea un nuevo hito
 *     tags: [Hitos]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CrearHitoRequest'
 *     responses:
 *       201:
 *         description: Hito creado correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Hito'
 *       400:
 *         description: Datos inválidos
 *       403:
 *         description: Solo un usuario con rol COLECTIVO puede realizar esta acción
 *       404:
 *         description: Proyecto inexistente
 *       500:
 *         description: Error interno del servidor
 */

/**
 * @swagger
 * /hito/{id}:
 *   get:
 *     summary: Obtiene un hito por id
 *     tags: [Hitos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Hito encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Hito'
 *       404:
 *         description: Hito inexistente
 *
 *   patch:
 *     summary: Actualiza un hito
 *     tags: [Hitos]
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
 *             $ref: '#/components/schemas/ActualizarHitoRequest'
 *     responses:
 *       200:
 *         description: Hito actualizado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Hito'
 *       400:
 *         description: Datos inválidos
 *       403:
 *         description: Solo un usuario con rol COLECTIVO puede realizar esta acción
 *       404:
 *         description: Hito inexistente
 *
 *   delete:
 *     summary: Elimina un hito
 *     tags: [Hitos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Hito eliminado correctamente
 *       403:
 *         description: Solo un usuario con rol COLECTIVO puede realizar esta acción
 *       404:
 *         description: Hito inexistente
 */

export function hitoRoutes(hitoController) {
    const router = Router();

    router.route("/")
        .get((req, res, next) =>
            hitoController.obtenerHitos(req, res, next)
        )
        .post(autorizarRoles(ROLES.COLECTIVO), (req, res, next) =>
            hitoController.crearHito(req, res, next)
        );

    router.route("/:id")
        .get((req, res, next) =>
            hitoController.obtenerHitoPorId(req, res, next)
        )
        .patch(autorizarRoles(ROLES.COLECTIVO), (req, res, next) =>
            hitoController.actualizarHito(req, res, next)
        )
        .delete(autorizarRoles(ROLES.COLECTIVO), (req, res, next) =>
            hitoController.eliminarHito(req, res, next)
        );

    return router;
}
