import { Router } from "express";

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
 *           type: integer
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
 *       404:
 *         description: No existe el perfil
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
export function perfilRoutes(perfilController) {
  const router = Router();

  router.route("/")
    .get((req, res, next) => perfilController.obtenerPerfiles(req, res, next))
    .post((req, res, next) => perfilController.crearPerfil(req, res, next))

  router.route("/:id/colaboradores-compatibles")
    .get((req, res, next) => perfilController.obtenerColaboradoresCompatibles(req, res, next))

  return router;
}