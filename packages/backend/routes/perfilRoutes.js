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

export function perfilRoutes(perfilController) {
  const router = Router();

  router.route("/")
    .get((req, res, next) => perfilController.obtenerPerfiles(req, res, next))
    .post((req, res, next) => perfilController.crearPerfil(req, res, next))

  router.route("/:id")
    .get((req, res, next) =>
        perfilController.obtenerPerfilPorId(req, res, next)
    )
    .patch((req, res, next) =>
        perfilController.actualizarPerfil(req, res, next)
    )
    .delete((req, res, next) =>
        perfilController.eliminarPerfil(req, res, next)
    );

  return router;
}