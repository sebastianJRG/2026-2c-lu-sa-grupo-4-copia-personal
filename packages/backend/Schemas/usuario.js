import mongoose from "mongoose";
import { Usuario } from "../Models/usuario.js";
import { ROLES } from "../Models/rol.js";

const usuarioSchema = new mongoose.Schema({
    nombreUsuario: { type: String, required: true, unique: true },
    contrasenia: { type: String, required: true },
    rol: { type: String, required: true, enum: Object.values(ROLES) },
    perfilId: { 
        type: mongoose.Schema.Types.ObjectId, 
        required: false, 
        default: null, 
        refPath: 'modeloPerfil' 
    },
    refreshToken: { type: String, default: null },
    activo: { type: Boolean, default: true }
});

usuarioSchema.virtual('modeloPerfil').get(function() {
    if (this.rol === ROLES.COLECTIVO) return 'Colectivo';
    if (this.rol === ROLES.PERSONA_COLABORADORA) return 'PersonaColaboradora';
    return null;
});

usuarioSchema.set('toJSON', { virtuals: true });
usuarioSchema.set('toObject', { virtuals: true });

usuarioSchema.loadClass(Usuario);

export const UsuarioModelo = mongoose.model("Usuario", usuarioSchema);