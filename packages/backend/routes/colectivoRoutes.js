import { Router } from "express";
import { autenticar } from "../middlewares/autenticar.js";
import { autorizarRoles } from "../middlewares/autorizarRoles.js";
import { autorizarPropioPerfil } from "../middlewares/autorizarPropioPerfil.js";
import { ROLES } from "../Models/rol.js";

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
 *         description: Datos inválidos o ubicación incompleta (provincia sin país, ciudad sin provincia)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: No existe el tipo de colectivo, el país o la provincia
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
/**
 * @swagger
 * /colectivo/{id}:
 *   patch:
 *     summary: Actualiza parcialmente los datos de un colectivo
 *     tags: [Colectivos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Id del colectivo
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ActualizarColectivoRequest'
 *     responses:
 *       200:
 *         description: Colectivo actualizado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Colectivo'
 *       400:
 *         description: Datos inválidos, body vacío o ubicación incompleta
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       404:
 *         description: No existe el colectivo, el tipo de colectivo, el país o la provincia
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       403:
 *         description: El usuario no tiene rol COLECTIVO, o intenta modificar el perfil de otro colectivo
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
    .get(autenticar, (req, res, next) => colectivoController.obtenerColectivos(req, res, next))
    .post(
      autenticar,
      autorizarRoles(ROLES.COLECTIVO),
      (req, res, next) => colectivoController.crearColectivo(req, res, next)
    );

  router.route("/:id")
    .patch(
      autenticar,
      autorizarRoles(ROLES.COLECTIVO),
      autorizarPropioPerfil,
      (req, res, next) => colectivoController.actualizarColectivo(req, res, next)
    )

  router.route("/:id/postulaciones")
    .get(
      autenticar,
      autorizarRoles(ROLES.COLECTIVO),
      (req, res, next) => colectivoController.obtenerPostulaciones(req, res, next)
    )

  router.route("/baja-colaborador")
    .patch(
      autenticar,
      autorizarRoles(ROLES.COLECTIVO),
      (req, res, next) => colectivoController.desanotarColaborador(req, res, next)
    )

  return router;
}
