
import { Router } from "express";
import { autorizarRoles } from "../middlewares/autorizarRoles.js";
import { ROLES } from "../Models/rol.js";

/**
 * @swagger
 * /proyecto:
 *   get:
 *     summary: Obtiene todos los proyectos
 *     tags: [Proyectos]
 *     parameters:
 *       - in: query
 *         name: colectivoId
 *         required: false
 *         description: Filtra los proyectos pertenecientes a un colectivo
 *         schema:
 *           type: string
 *         example: "6af513db83cba6d57835416b"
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
 *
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
 *         description: Datos inválidos
 *       403:
 *         description: Solo un usuario con rol COLECTIVO puede realizar esta acción
 *       404:
 *         description: Colectivo o perfil inexistente
 *       500:
 *         description: Error interno del servidor
 */

/**
 * @swagger
 * /proyecto/{id}:
 *   get:
 *     summary: Obtiene un proyecto por su ID
 *     tags: [Proyectos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID del proyecto
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Proyecto encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Proyecto'
 *       404:
 *         description: Proyecto inexistente
 *       500:
 *         description: Error interno del servidor
 *
 *   patch:
 *     summary: Actualiza los datos de un proyecto
 *     tags: [Proyectos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID del proyecto a actualizar
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               titulo:
 *                 type: string
 *                 example: "Plataforma de Donaciones Solidarias"
 *               descripcion:
 *                 type: string
 *                 example: "Plataforma web para gestionar donaciones"
 *               busquedaAbierta:
 *                 type: boolean
 *                 example: true
 *               busquedaAbiertaHasta:
 *                 type: string
 *                 format: date
 *                 nullable: true
 *                 example: "2026-12-31"
 *             minProperties: 1
 *             additionalProperties: false
 *     responses:
 *       200:
 *         description: Proyecto actualizado correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Proyecto'
 *       400:
 *         description: Datos inválidos o proyecto cerrado
 *       403:
 *         description: Solo un usuario con rol COLECTIVO puede realizar esta acción
 *       404:
 *         description: Proyecto inexistente
 *       500:
 *         description: Error interno del servidor
 */

/**
 * @swagger
 * /proyecto/{id}/cierre:
 *   patch:
 *     summary: Cierra un proyecto
 *     tags: [Proyectos]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID del proyecto a cerrar
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Proyecto cerrado correctamente
 *       403:
 *         description: Solo un usuario con rol COLECTIVO puede realizar esta acción
 *       404:
 *         description: Proyecto inexistente
 *       500:
 *         description: Error interno del servidor
 */

export function proyectoRoutes(proyectoController) {
  const router = Router();

  router.route("/")
      .get((req, res, next) =>
          proyectoController.obtenerProyectos(req, res, next)
      )
      .post(autorizarRoles(ROLES.COLECTIVO), (req, res, next) =>
          proyectoController.crearProyecto(req, res, next)
      );

  router.route("/:id")
      .get((req, res, next) =>
          proyectoController.obtenerProyectoPorId(req, res, next)
      )
      .patch(autorizarRoles(ROLES.COLECTIVO), (req, res, next) =>
          proyectoController.actualizarProyecto(req, res, next)
      );

  router.route("/:id/cierre")
      .patch(autorizarRoles(ROLES.COLECTIVO), (req, res, next) =>
          proyectoController.cerrarProyecto(req, res, next)
      );

  router.post("/:id/perfiles", autorizarRoles(ROLES.COLECTIVO), proyectoController.agregarPerfil);

  router.patch("/:id/perfiles/:perfilId/limite", autorizarRoles(ROLES.COLECTIVO), proyectoController.actualizarLimitePerfil);

  return router;
}
