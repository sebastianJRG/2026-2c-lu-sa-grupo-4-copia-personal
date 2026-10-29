import mongoose from "mongoose";
import { boolean } from "zod";
import { Colaboracion } from "../Models/colaboracion.js";
import "./personaColaboradora.js";
import "./proyecto.js";

const colaboracionSchema = new mongoose.Schema({
    fechaInscripcion: { type: Date, required: true },
    personaColaboradoraId: { type: mongoose.Schema.Types.ObjectId, ref: "PersonaColaboradora", required: true },
    proyectoId: { type: mongoose.Schema.Types.ObjectId, ref: "Proyecto", required: true },
    anonimidad: { type: boolean, required: true },
});

colaboracionSchema.loadClass(Colaboracion);

export const ColaboracionModelo = mongoose.model("Colaboracion", colaboracionSchema);
