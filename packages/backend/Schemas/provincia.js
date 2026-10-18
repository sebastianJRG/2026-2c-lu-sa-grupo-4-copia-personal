import mongoose from "mongoose";
import { Provincia } from "../Models/provincia.js";

const provinciaSchema = new mongoose.Schema({
    nombre: { type: String, required: true },
});

provinciaSchema.loadClass(Provincia);

export const ProvinciaModelo = mongoose.model("Provincia", provinciaSchema);
