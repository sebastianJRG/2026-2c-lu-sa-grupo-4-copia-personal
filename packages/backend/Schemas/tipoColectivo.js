import mongoose from "mongoose";
import { TipoColectivo } from "../Models/tipoColectivo.js";

const tipoColectivoSchema = new mongoose.Schema({
    nombre: { type: String, required: true },
});

tipoColectivoSchema.loadClass(TipoColectivo);

export const TipoColectivoModelo = mongoose.model("TipoColectivo", tipoColectivoSchema);
