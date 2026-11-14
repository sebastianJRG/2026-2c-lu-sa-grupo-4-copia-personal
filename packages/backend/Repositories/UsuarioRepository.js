import { UsuarioModelo } from "../Schemas/usuario.js";
import { MongoRepositorio } from "./MongoRepositorio.js";

export class UsuarioRepository extends MongoRepositorio {

    constructor() {
        super(UsuarioModelo, ["perfilId"]);
    }

    async buscarPorNombreUsuario(nombreUsuario) {
        return await this.modelo
            .findOne({ nombreUsuario: nombreUsuario })
            .populate(this.populate);
    }

    async buscarPorRefreshToken(token) {
        return await this.modelo
            .findOne({ refreshToken: token, activo: true })
            .populate(this.populate); 
    }

    // --- NUEVO MÉTODO ESPECÍFICO DE SEGURIDAD ---
    async actualizarRefreshToken(usuarioId, refreshToken) {
        // Ejecuta un update directo en MongoDB sin instanciar un documento pesado.
        // Es atómico, rápido y sortea los problemas del MongoRepositorio base.
        await this.modelo.updateOne(
            { _id: usuarioId },
            { $set: { refreshToken: refreshToken } }
        );
    }

    async actualizarPerfilId(usuarioId, perfilId) {
        await this.modelo.updateOne(
            { _id: usuarioId },
            { $set: { perfilId: perfilId } }
        );
    }
}