import { AsignarPerfilUsuarioRequest } from "../Dto/asignarPerfilUsuarioRequest.js";
import { CrearUsuarioRequest } from "../Dto/crearUsuario.js";
import { LoginRequest } from "../Dto/loginRequest.js";

export class UsuarioController {

    constructor(usuarioService) {
        this.usuarioService = usuarioService;
    }

    crearUsuario = async (req, res, next) => {
        try {
            const request = new CrearUsuarioRequest(req.body ?? {});

            const usuarioCreado = await this.usuarioService.crear(request);

            return res.status(201).json({
                id: usuarioCreado.id,
                nombreUsuario: usuarioCreado.nombreUsuario,
                rol: usuarioCreado.rol,
                perfilId: usuarioCreado.perfilId,
                activo: usuarioCreado.activo
            });
        } catch (error) {
            return next(error);
        }
    }

    login = async (req, res, next) => {
        try {
            const request = new LoginRequest(req.body ?? {});

            const { accessToken, refreshToken, usuario } = await this.usuarioService.autenticar(
                request.nombreUsuario, 
                request.contrasenia
            );

            // Retornamos ambos tokens en el payload JSON.
            // El frontend será responsable de almacenarlos.
            return res.status(200).json({
                accessToken,
                refreshToken,
                usuario: {
                    id: usuario.id,
                    nombreUsuario: usuario.nombreUsuario,
                    rol: usuario.rol,
                    perfilId: usuario.perfilId
                }
            });
        } catch (error) {
            return next(error);
        }
    }

    renovarToken = async (req, res, next) => {
        try {
            // Extraemos el refresh token de la cabecera personalizada 'x-refresh-token'
            const refreshTokenActual = req.header('x-refresh-token');

            if (!refreshTokenActual) {
                return res.status(401).json({ error: "No se proporcionó token de renovación en las cabeceras" });
            }

            const { accessToken, refreshToken } = await this.usuarioService.renovarTokens(refreshTokenActual);

            // Se devuelven los tokens rotados
            return res.status(200).json({ 
                accessToken,
                refreshToken
            });
        } catch (error) {
            return next(error);
        }
    }

    cerrarSesion = async (req, res, next) => {
        try {
            const refreshToken = req.header('x-refresh-token');

            if (refreshToken) {
                await this.usuarioService.cerrarSesion(refreshToken);
            }

            return res.status(200).json({ message: "Sesión cerrada correctamente" });
        } catch (error) {
            return next(error);
        }
    }

    obtenerPerfil = async (req, res, next) => {
        try {
            const usuario = await this.usuarioService.obtenerPerfil(req.usuario.id);

            return res.status(200).json({
                id: usuario.id,
                nombreUsuario: usuario.nombreUsuario,
                rol: usuario.rol,
                activo: usuario.activo,
                // Al estar populado por el repositorio, perfilId contiene el objeto Colectivo o PersonaColaboradora
                perfil: usuario.perfilId 
            });
        } catch (error) {
            return next(error);
        }
    }

    asignarPerfil = async (req, res, next) => {
        try {
            const request = new AsignarPerfilUsuarioRequest(req.body ?? {});

            const { usuario, accessToken, refreshToken } = await this.usuarioService.asignarPerfil(
                req.usuario.id,
                request.perfilId
            );

            return res.status(200).json({
                accessToken,
                refreshToken,
                usuario: {
                    id: usuario.id,
                    nombreUsuario: usuario.nombreUsuario,
                    rol: usuario.rol,
                    perfilId: usuario.perfilId
                }
            });
        } catch (error) {
            return next(error);
        }
    }
}