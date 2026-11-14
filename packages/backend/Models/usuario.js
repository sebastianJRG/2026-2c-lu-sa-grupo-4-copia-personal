export class Usuario {
    constructor(nombreUsuario, contraseniaHasheada, rol, perfilId = null) {
        this.id = null;
        this.nombreUsuario = nombreUsuario;
        this.contrasenia = contraseniaHasheada; 
        this.rol = rol; 
        this.perfilId = perfilId;
        this.activo = true;
        this.refreshToken = null; // <-- String único o null
    }

    tieneRol(rolRequerido) {
        return this.rol === rolRequerido;
    }

    desactivar() {
        this.activo = false;
        return this;
    }

    activar() {
        this.activo = true;
        return this;
    }

    actualizarContrasenia(nuevaContrasenia) {
        if (!nuevaContrasenia || nuevaContrasenia === this.contrasenia) {
            throw new Error("Contraseña inválida");
        }
        this.contrasenia = nuevaContrasenia;
        return this;
    }

    asignarRefreshToken(token) {
        this.refreshToken = token;
        return this;
    }

    revocarRefreshToken() {
        this.refreshToken = null;
        return this;
    }

    asignarPerfil(perfilId) {
        if (this.perfilId) {
            throw new Error("El usuario ya tiene un perfil asociado");
        }
        if (!perfilId) {
            throw new Error("El ID de perfil es obligatorio");
        }
        this.perfilId = perfilId;
        return this;
    }
}