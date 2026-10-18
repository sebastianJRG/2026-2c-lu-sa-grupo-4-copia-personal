import mongoose from "mongoose";
import { Hito } from "../Models/hito.js";
import "./proyecto.js";

const hitoSchema = new mongoose.Schema({
    fecha: { type: Date, required: true },
    porcentajeConcrecion: { type: Number, min: 0, max: 100, required: true },
    descripcion: { type: String, required: true },
    proyecto: { type: mongoose.Schema.Types.ObjectId, ref: "Proyecto", required: true },
});

hitoSchema.loadClass(Hito);

export const HitoModelo = mongoose.model("Hito", hitoSchema);
