import { Router } from "express";
import { autorizarRoles } from "../middlewares/autorizarRoles.js";
import { ROLES } from "../Models/rol.js";

/**
 * @swagger
 * /perfil:
 *   get:
 *     summary: Obtiene todos los perfiles
 *     tags: [Perfiles]
 *     responses:
 *       200:
 *         description: Listado de perfiles
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Perfil'
 *       500:
 *         description: Error interno del servidor
 *   post:
 *     summary: Crea un nuevo perfil
 *     tags: [Perfiles]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CrearPerfilRequest'
 *     responses:
 *       201:
 *         description: Perfil creado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Perfil'
 *       400:
 *         description: Datos inválidos
 *       403:
 *         description: Solo un usuario con rol COLECTIVO puede realizar esta acción
 *       409:
 *         description: El perfil ya existe
 *       500:
 *         description: Error interno del servidor
 */

/**
 * @swagger
 * /perfil/{id}/colaboradores-compatibles:
 *   get:
 *     summary: Busca personas colaboradoras compatibles con un perfil
 *     description: Una persona es compatible si tiene todas las habilidades requeridas del perfil. No incluye datos de contacto.
 *     tags: [Perfiles]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Id del perfil
 *     responses:
 *       200:
 *         description: Personas colaboradoras compatibles
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/ColaboradorCompatible'
 *       403:
 *         description: Solo un usuario con rol COLECTIVO puede realizar esta acción
 *       404:
 *         description: No existe el perfil
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */

/**
 * @swagger
 * /perfil/{id}:
 *   get:
 *     summary: Obtiene un perfil por su ID
 *     tags: [Perfiles]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del perfil a consultar
 *     responses:
 *       200:
 *         description: Perfil encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Perfil'
 *       404:
 *         description: Perfil no encontrado
 *       500:
 *         description: Error interno del servidor
 *
 *   patch:
 *     summary: Actualiza parcialmente un perfil existente
 *     tags: [Perfiles]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del perfil a actualizar
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ActualizarPerfilRequest'
 *     responses:
 *       200:
 *         description: Perfil actualizado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Perfil'
 *       400:
 *         description: Datos inválidos, tipos incorrectos o payload vacío
 *       403:
 *         description: Solo un usuario con rol COLECTIVO puede realizar esta acción
 *       404:
 *         description: Perfil no encontrado
 *       500:
 *         description: Error interno del servidor
 *
 *   delete:
 *     summary: Elimina un perfil por su ID
 *     tags: [Perfiles]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID del perfil a eliminar
 *     responses:
 *       204:
 *         description: Perfil eliminado correctamente (sin contenido)
 *       403:
 *         description: Solo un usuario con rol COLECTIVO puede realizar esta acción
 *       404:
 *         description: Perfil no encontrado
 *       500:
 *         description: Error interno del servidor
 */
export function perfilRoutes(perfilController) {
  const router = Router();

  router.route("/")
    .get((req, res, next) => perfilController.obtenerPerfiles(req, res, next))
    .post(autorizarRoles(ROLES.COLECTIVO), (req, res, next) => perfilController.crearPerfil(req, res, next))

  router.route("/:id/colaboradores-compatibles")
    .get(autorizarRoles(ROLES.COLECTIVO), (req, res, next) => perfilController.obtenerColaboradoresCompatibles(req, res, next))

  router.route("/:id")
    .get((req, res, next) =>
        perfilController.obtenerPerfilPorId(req, res, next)
    )
    .patch(autorizarRoles(ROLES.COLECTIVO), (req, res, next) =>
        perfilController.actualizarPerfil(req, res, next)
    )
    .delete(autorizarRoles(ROLES.COLECTIVO), (req, res, next) =>
        perfilController.eliminarPerfil(req, res, next)
    );

  return router;
}
