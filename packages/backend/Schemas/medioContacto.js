import mongoose from "mongoose";
import { MedioContacto } from "../Models/medioContacto.js";
import { TipoMedioContacto } from "../Models/tipoMedioContacto.js";

export const medioContactoSchema = new mongoose.Schema({
    tipo: { type: String, enum: Object.values(TipoMedioContacto), required: true },
    valor: { type: String, required: true },
}, { _id: false, id: false });

medioContactoSchema.loadClass(MedioContacto);
