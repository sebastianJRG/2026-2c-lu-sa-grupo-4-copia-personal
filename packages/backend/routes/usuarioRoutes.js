import { Router } from "express";
import { autenticar } from "../middlewares/autenticar.js";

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
 * /usuario/perfil:
 *   get:
 *     summary: Obtiene los datos del usuario autenticado y su perfil asociado
 *     tags: [Usuarios]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Datos del usuario autenticado
 *       401:
 *         description: Token no proporcionado, inválido o expirado
 *       403:
 *         description: El rol del usuario no tiene permisos para acceder
 *       404:
 *         description: Usuario no encontrado
 */
export function usuarioRoutes(usuarioController) {
    const router = Router();

    // Públicas: alta de credenciales y autenticación inicial
    router.route("/")
        .post((req, res, next) => usuarioController.crearUsuario(req, res, next));

    router.route("/login")
        .post((req, res, next) => usuarioController.login(req, res, next));

    // Sin middleware autenticar: dependen de x-refresh-token
    router.route("/refresh")
        .post((req, res, next) => usuarioController.renovarToken(req, res, next));

    router.route("/logout")
        .post((req, res, next) => usuarioController.cerrarSesion(req, res, next));

    // Protegida: requiere Bearer token válido
    router.route("/perfil")
        .get(autenticar, (req, res, next) => usuarioController.obtenerPerfil(req, res, next))
        .patch(autenticar, (req, res, next) => usuarioController.asignarPerfil(req, res, next));

    return router;
}