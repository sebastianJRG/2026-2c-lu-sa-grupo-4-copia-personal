import mongoose from "mongoose";
import { Colectivo } from "../Models/colectivo.js";
import "./tipoColectivo.js";
import "./pais.js";
import "./provincia.js";
import "./proyecto.js";

const colectivoSchema = new mongoose.Schema({
    nombre: { type: String, required: true },
    descripcion: String,
    tipoColectivo: { type: mongoose.Schema.Types.ObjectId, ref: "TipoColectivo", required: true },
    pais: { type: mongoose.Schema.Types.ObjectId, ref: "Pais" },
    provincia: { type: mongoose.Schema.Types.ObjectId, ref: "Provincia" },
    ciudad: String,
    proyectos: [{ type: mongoose.Schema.Types.ObjectId, ref: "Proyecto" }],
    notificacionesEnviadas: [{ type: mongoose.Schema.Types.ObjectId, ref: "Notificacion" }],
    usuarioCreador: { type: mongoose.Schema.Types.ObjectId, ref: "Usuario" },
});

colectivoSchema.loadClass(Colectivo);

export const ColectivoModelo = mongoose.model("Colectivo", colectivoSchema);
