import mongoose from "mongoose";
import { ModalidadColaboracion } from "../Models/modalidadColaboracion.js";
import { Perfil } from "../Models/perfil.js";
import { UnidadCompromiso } from "../Models/unidadCompromiso.js";
import "./habilidad.js";

const perfilSchema = new mongoose.Schema({
    nombre: { type: String, required: true },
    descripcion: String,
    unidadCompromiso: { type: String, enum: Object.values(UnidadCompromiso), required: true },
    cantidadHoras: { type: Number, required: true },
    modalidadesColaboracion: [{ type: String, enum: Object.values(ModalidadColaboracion) }],
    habilidadesRequeridas: [{ type: mongoose.Schema.Types.ObjectId, ref: "Habilidad" }],
    habilidadesOpcionales: [{ type: mongoose.Schema.Types.ObjectId, ref: "Habilidad" }],
    limiteColaboraciones: { type: Number, required: false },
});

perfilSchema.loadClass(Perfil);

export const PerfilModelo = mongoose.model("Perfil", perfilSchema);
