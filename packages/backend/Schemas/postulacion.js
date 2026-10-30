import mongoose from "mongoose";
import { Postulacion } from "../Models/postulacion.js";
import "./personaColaboradora.js";
import "./perfil.js";
import { EstadoPostulacion } from "../Models/estadoPostulacion.js";
import { OrigenBaja } from "../Models/origenBaja.js";

const postulacionSchema = new mongoose.Schema({
    fechaPostulacion: { type: Date, required: true },
    fechaRevision: { type: Date },
    estado: { type: String, enum: Object.values(EstadoPostulacion), required: true },
    esAnonima: { type: Boolean, required: true },
    fechaBaja: { type: Date },
    origenBaja: { type: String, enum: Object.values(OrigenBaja), required: true },
    personaColaboradoraId: { type: mongoose.Schema.Types.ObjectId, ref: "PersonaColaboradora", required: true },
    perfilId: { type: mongoose.Schema.Types.ObjectId, ref: "Perfil", required: true },
});

postulacionSchema.loadClass(Postulacion);

export const PostulacionModelo = mongoose.model("Postulacion", postulacionSchema);
