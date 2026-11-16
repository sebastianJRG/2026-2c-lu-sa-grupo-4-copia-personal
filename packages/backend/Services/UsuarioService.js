import { Usuario } from "../Models/usuario.js";
import { hashearContrasenia, verificarContrasenia } from "../utils/hashing.js";
import { generarAccessToken, generarRefreshToken, verificarToken } from "../utils/jwt.js";
import { ConflictError, ForbiddenError, NotFoundError, UnauthorizedError } from "../errors/AppError.js";
import { ROLES } from "../Models/rol.js";

// usuario.perfilId puede llegar como el id crudo o, si el usuario salio de un
// metodo del repositorio que lo popula (buscarPorNombreUsuario, buscarPorId,
// buscarPorRefreshToken), como el documento completo de Colectivo o
// PersonaColaboradora. Para el JWT y para lo que se expone como "perfilId" en
// las respuestas, siempre hace falta solo el id.
function idDePerfil(valor) {
    if (!valor) return null;
    return typeof valor === "object" ? String(valor.id ?? valor._id) : String(valor);
}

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
            throw new UnauthorizedError("Credenciales inválidas");
        }

        const contraseniaValida = await verificarContrasenia(contraseniaPlana, usuario.contrasenia);
        
        if (!contraseniaValida) {
            throw new UnauthorizedError("Credenciales inválidas");
        }

        // buscarPorNombreUsuario popula perfilId: lo normalizamos a un id plano
        // antes de armar el payload y de devolver usuario (el controller vuelca
        // usuario.perfilId tal cual al JSON de respuesta del login).
        usuario.perfilId = idDePerfil(usuario.perfilId);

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

    // buscarPorRefreshToken tambien popula perfilId: mismo motivo que en autenticar().
    usuario.perfilId = idDePerfil(usuario.perfilId);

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

        if (usuario.perfilId) {
            // usuarioRepository solo popula un nivel: el Colectivo o PersonaColaboradora
            // que trae todavia tiene sus propias referencias (tipoColectivo, habilidades,
            // pais, provincia) sin resolver. Lo volvemos a buscar por el repositorio
            // correcto segun el rol, que ya sabe popular esas referencias (es el mismo
            // que usan los endpoints propios de cada entidad).
            const repositorioPerfil = usuario.rol === ROLES.COLECTIVO
                ? this.colectivoRepository
                : this.personaColaboradoraRepository;

            usuario.perfilId = await repositorioPerfil.buscarPorId(usuario.perfilId.id);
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

        if (!perfilExistente.usuarioCreador || String(perfilExistente.usuarioCreador) !== String(usuario.id)) {
            throw new ForbiddenError("Solo podés asociar un perfil creado por tu propio usuario");
        }

        usuario.asignarPerfil(perfilId);
        await this.usuarioRepository.actualizarPerfilId(usuario.id, perfilId);

        // usuario.perfilId ya es un id plano en este punto (buscarPorId lo trajo en
        // null y asignarPerfil lo seteo directo), pero normalizamos igual para no
        // depender de ese orden si el método cambia más adelante.
        usuario.perfilId = idDePerfil(usuario.perfilId);

        // Rotación obligatoria de tokens para reflejar el nuevo perfilId en el JWT
        const payload = { id: usuario.id, rol: usuario.rol, perfilId: usuario.perfilId };
        const accessToken = generarAccessToken(payload);
        const refreshToken = generarRefreshToken({ id: usuario.id });

        usuario.asignarRefreshToken(refreshToken);
        await this.usuarioRepository.actualizarRefreshToken(usuario.id, usuario.refreshToken);

        return { usuario, accessToken, refreshToken };
    }
}