import mongoose from "mongoose";
import { Notificacion } from "../Models/notificacion.js";
import { medioContactoSchema } from "./medioContacto.js";
import "./colectivo.js";
import "./perfil.js";
import "./personaColaboradora.js";

const notificacionSchema = new mongoose.Schema({
    fecha: { type: Date, default: Date.now },
    contenido: { type: String, required: true },
    colectivo: { type: mongoose.Schema.Types.ObjectId, ref: "Colectivo", required: true },
    personaColaboradora: { type: mongoose.Schema.Types.ObjectId, ref: "PersonaColaboradora", required: true },
    perfil: { type: mongoose.Schema.Types.ObjectId, ref: "Perfil", default: null },
    mediosExternosUtilizados: [medioContactoSchema],
});

notificacionSchema.loadClass(Notificacion);

export const NotificacionModelo = mongoose.model("Notificacion", notificacionSchema);
