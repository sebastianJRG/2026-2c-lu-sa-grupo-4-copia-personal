import { Usuario } from "../Models/usuario.js";
import { hashearContrasenia, verificarContrasenia } from "../utils/hashing.js";
import { generarAccessToken, generarRefreshToken, verificarToken } from "../utils/jwt.js";
import { ConflictError, NotFoundError, UnauthorizedError } from "../errors/AppError.js";
import { ROLES } from "../Models/rol.js";

export class UsuarioService {
    constructor(usuarioRepository, colectivoRepository, personaColaboradoraRepository) {
        this.usuarioRepository = usuarioRepository;
        this.colectivoRepository = colectivoRepository;
        this.personaColaboradoraRepository = personaColaboradoraRepository;
    }

    async crear(request) {
        const usuarioExistente = await this.usuarioRepository.buscarPorNombreUsuario(request.nombreUsuario);
        if (usuarioExistente) {
            throw new ConflictError(`El nombre de usuario '${request.nombreUsuario}' ya está registrado.`);
        }

        const contraseniaHasheada = await hashearContrasenia(request.contrasenia);

        const usuario = new Usuario(
            request.nombreUsuario,
            contraseniaHasheada,
            request.rol,
            null
        );

        return await this.usuarioRepository.crear(usuario);
    }

    async autenticar(nombreUsuario, contraseniaPlana) {
        const usuario = await this.usuarioRepository.buscarPorNombreUsuario(nombreUsuario);
        
        if (!usuario || !usuario.activo) {
            throw new Error("Credenciales inválidas");
        }

        const contraseniaValida = await verificarContrasenia(contraseniaPlana, usuario.contrasenia);
        
        if (!contraseniaValida) {
            throw new UnauthorizedError("Credenciales inválidas");
        }

        const payload = { id: usuario.id, rol: usuario.rol, perfilId: usuario.perfilId };
        
        const accessToken = generarAccessToken(payload);
        const refreshToken = generarRefreshToken({ id: usuario.id });

        usuario.asignarRefreshToken(refreshToken);
        
        // CORRECCIÓN: Llamamos al nuevo método optimizado
        await this.usuarioRepository.actualizarRefreshToken(usuario.id, usuario.refreshToken); 

        return { accessToken, refreshToken, usuario };
    }

    async renovarTokens(refreshTokenActual) {
    if (!refreshTokenActual) {
        throw new UnauthorizedError("Refresh token requerido");
    }

    try {
        verificarToken(refreshTokenActual, process.env.JWT_REFRESH_SECRET);
    } catch (error) {
        if (error.name === "TokenExpiredError") {
            throw new UnauthorizedError("El refresh token expiró, volvé a iniciar sesión");
        }
        if (error.name === "JsonWebTokenError" || error.name === "NotBeforeError") {
            throw new UnauthorizedError("Refresh token inválido");
        }
        // Cualquier otro error (ej. JWT_REFRESH_SECRET sin configurar) se relanza para que errorHandler lo devuelva como 500
        throw error;
    }

    const usuario = await this.usuarioRepository.buscarPorRefreshToken(refreshTokenActual);

    if (!usuario) {
        throw new UnauthorizedError("Refresh token revocado o no coincide");
    }

    const payload = { id: usuario.id, rol: usuario.rol, perfilId: usuario.perfilId };
    const nuevoAccessToken = generarAccessToken(payload);
    const nuevoRefreshToken = generarRefreshToken({ id: usuario.id });

    usuario.asignarRefreshToken(nuevoRefreshToken);
    await this.usuarioRepository.actualizarRefreshToken(usuario.id, usuario.refreshToken);

    return { accessToken: nuevoAccessToken, refreshToken: nuevoRefreshToken };
}

    async cerrarSesion(refreshToken) {
        const usuario = await this.usuarioRepository.buscarPorRefreshToken(refreshToken);
        if (usuario) {
            usuario.revocarRefreshToken();
            
            // CORRECCIÓN: Llamamos al nuevo método para establecer el token a null
            await this.usuarioRepository.actualizarRefreshToken(usuario.id, usuario.refreshToken);
        }
        return true;
    }
    
    async obtenerPerfil(usuarioId) {
        const usuario = await this.usuarioRepository.buscarPorId(usuarioId);
        
        if (!usuario || !usuario.activo) {
            throw new NotFoundError("Usuario no encontrado o inactivo");
        }

        return usuario;
    }

    async asignarPerfil(usuarioId, perfilId) {
        const usuario = await this.usuarioRepository.buscarPorId(usuarioId);
        if (!usuario || !usuario.activo) {
            throw new NotFoundError("Usuario no encontrado o inactivo");
        }

        if (usuario.perfilId) {
            throw new ConflictError("El usuario ya tiene un perfil asociado");
        }

        // Validación de integridad referencial según el rol del usuario
        const perfilExistente = usuario.rol === ROLES.COLECTIVO
            ? await this.colectivoRepository.buscarPorId(perfilId)
            : await this.personaColaboradoraRepository.buscarPorId(perfilId);

        if (!perfilExistente) {
            throw new NotFoundError(`No existe el perfil de tipo ${usuario.rol} con el ID proporcionado`);
        }

        usuario.asignarPerfil(perfilId);
        await this.usuarioRepository.actualizarPerfilId(usuario.id, perfilId);

        // Rotación obligatoria de tokens para reflejar el nuevo perfilId en el JWT
        const payload = { id: usuario.id, rol: usuario.rol, perfilId: usuario.perfilId };
        const accessToken = generarAccessToken(payload);
        const refreshToken = generarRefreshToken({ id: usuario.id });

        usuario.asignarRefreshToken(refreshToken);
        await this.usuarioRepository.actualizarRefreshToken(usuario.id, usuario.refreshToken);

        return { usuario, accessToken, refreshToken };
    }
}