export class Usuario {
    constructor(nombreUsuario, contraseniaHasheada, rol, perfilId) {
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
}