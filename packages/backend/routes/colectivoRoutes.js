import { Router } from "express";
import { autenticar } from "../middlewares/autenticar.js";
import { autorizarRoles } from "../middlewares/autorizarRoles.js";
import { autorizarPropietario } from "../middlewares/autorizarPropietario.js";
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
/**
 * @swagger
 * /colectivo/{id}/postulaciones:
 *   get:
 *     summary: Obtiene las postulaciones recibidas en los perfiles de los proyectos del colectivo
 *     description: >
 *       Incluye los datos públicos de la persona (sin medios de contacto), el perfil con su
 *       limiteColaboraciones y el proyecto. esAnonima solo afecta lo que se muestra públicamente:
 *       el colectivo siempre ve quién se postuló.
 *     tags: [Colectivos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Id del colectivo
 *     responses:
 *       200:
 *         description: Postulaciones recibidas
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/PostulacionDetalle'
 *       401:
 *         description: Falta el token o no es válido
 *       403:
 *         description: El usuario no es un colectivo o el id no es el suyo
 *       404:
 *         description: No existe el colectivo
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

  // "/baja-colaborador" tiene que registrarse antes que "/:id": Express matchea
  // por orden de registro, y "/:id" (un solo segmento, igual que "baja-colaborador")
  // la taparía, cayendo en autorizarPropietario con id="baja-colaborador" en vez
  // de llegar nunca al controller real.
  router.route("/baja-colaborador")
    .patch(
      autenticar,
      autorizarRoles(ROLES.COLECTIVO),
      (req, res, next) => colectivoController.desanotarColaborador(req, res, next)
    )

  router.route("/:id")
    .patch(
      autenticar,
      autorizarRoles(ROLES.COLECTIVO),
      autorizarPropietario((req) => req.params.id),
      (req, res, next) => colectivoController.actualizarColectivo(req, res, next)
    )

  router.route("/:id/postulaciones")
    .get(
      autenticar,
      autorizarRoles(ROLES.COLECTIVO),
      autorizarPropietario((req) => req.params.id),
      (req, res, next) => colectivoController.obtenerPostulaciones(req, res, next)
    )

  return router;
}
