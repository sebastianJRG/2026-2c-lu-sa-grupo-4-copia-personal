import { Router } from "express";

/**
 * @swagger
 * /usuario:
 *   post:
 *     summary: Crea un nuevo usuario
 *     tags: [Usuarios]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CrearUsuarioRequest'
 *     responses:
 *       201:
 *         description: Usuario creado exitosamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Usuario'
 *       400:
 *         description: Datos de entrada inválidos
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
 * 
 * /usuario/login:
 *   post:
 *     summary: Inicia sesión en el sistema
 *     tags: [Usuarios]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *     responses:
 *       200:
 *         description: Inicio de sesión exitoso (devuelve accessToken, refreshToken y datos del usuario)
 *       400:
 *         description: Datos de entrada inválidos
 *       401:
 *         description: Credenciales inválidas
 *       500:
 *         description: Error interno del servidor
 * 
 * /usuario/refresh:
 *   post:
 *     summary: Renueva los tokens de acceso y actualización
 *     tags: [Usuarios]
 *     security: []
 *     parameters:
 *       - in: header
 *         name: x-refresh-token
 *         schema:
 *           type: string
 *         required: true
 *         description: Token de actualización vigente
 *     responses:
 *       200:
 *         description: Tokens renovados exitosamente (rotación completada)
 *       401:
 *         description: Token no proporcionado, expirado o inválido
 *       500:
 *         description: Error interno del servidor
 * 
 * /usuario/logout:
 *   post:
 *     summary: Cierra la sesión activa revocando el Refresh Token
 *     tags: [Usuarios]
 *     security: []
 *     parameters:
 *       - in: header
 *         name: x-refresh-token
 *         schema:
 *           type: string
 *         required: true
 *         description: Token de actualización a revocar
 *     responses:
 *       200:
 *         description: Sesión cerrada correctamente
 *       500:
 *         description: Error interno del servidor
 */
export function usuarioRoutes(usuarioController) {
    const router = Router();

    router.route("/")
        .post((req, res, next) => usuarioController.crearUsuario(req, res, next));

    router.route("/login")
        .post((req, res, next) => usuarioController.login(req, res, next));

    router.route("/refresh")
        .post((req, res, next) => usuarioController.renovarToken(req, res, next));

    router.route("/logout")
        .post((req, res, next) => usuarioController.cerrarSesion(req, res, next));

    return router;
}