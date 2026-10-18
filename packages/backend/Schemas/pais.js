import mongoose from "mongoose";
import { Pais } from "../Models/pais.js";

const paisSchema = new mongoose.Schema({
    nombre: { type: String, required: true },
});

paisSchema.loadClass(Pais);

export const PaisModelo = mongoose.model("Pais", paisSchema);
