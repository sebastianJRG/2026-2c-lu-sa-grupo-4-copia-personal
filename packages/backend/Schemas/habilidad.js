import mongoose from "mongoose";
import { Habilidad } from "../Models/habilidad.js";

const habilidadSchema = new mongoose.Schema({
    titulo: { type: String, required: true },
    codigo: { type: String, required: true, unique: true },
    descripcion: String,
});

habilidadSchema.loadClass(Habilidad);

export const HabilidadModelo = mongoose.model("Habilidad", habilidadSchema);
