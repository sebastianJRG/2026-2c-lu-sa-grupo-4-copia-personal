import mongoose from "mongoose";
import { EstadoProyecto } from "../Models/estadoProyecto.js";
import { Proyecto } from "../Models/proyecto.js";
import "./colaboracion.js";
import "./colectivo.js";
import "./hito.js";
import "./perfil.js";

const proyectoSchema = new mongoose.Schema({
    titulo: { type: String, required: true },
    descripcion: String,
    estado: { type: String, enum: Object.values(EstadoProyecto), default: EstadoProyecto.PUBLICADO },
    fechaAlta: Date,
    fechaCierre: Date,
    colectivo: { type: mongoose.Schema.Types.ObjectId, ref: "Colectivo", required: true },
    perfiles: [{ type: mongoose.Schema.Types.ObjectId, ref: "Perfil" }],
    colaboraciones: [{ type: mongoose.Schema.Types.ObjectId, ref: "Colaboracion" }],
    hitos: [{ type: mongoose.Schema.Types.ObjectId, ref: "Hito" }],
    busquedaAbierta: { type: Boolean, required: true },
    busquedaAbiertaHasta: { type: Date, required: false },
    urlRepositorio: { type: String, default: null },
    urlProduccion: { type: String, default: null },
});

proyectoSchema.loadClass(Proyecto);

export const ProyectoModelo = mongoose.model("Proyecto", proyectoSchema);
