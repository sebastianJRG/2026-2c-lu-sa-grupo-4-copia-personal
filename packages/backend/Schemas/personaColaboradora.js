import mongoose from "mongoose";
import { PersonaColaboradora } from "../Models/personaColaboradora.js";
import { Cuenta } from "../Models/cuenta.js";
import { MedioContacto } from "../Models/medioContacto.js";
import { Pronombres } from "../Models/pronombres.js";
import { TipoCuenta } from "../Models/tipoCuenta.js";
import { TipoMedioContacto } from "../Models/tipoMedioContacto.js";
import "./habilidad.js";
import "./colaboracion.js";

const cuentaSchema = new mongoose.Schema({
    nombreUsuario: { type: String, required: true },
    tipoCuenta: { type: String, enum: Object.values(TipoCuenta), required: true },
}, { _id: false, id: false });

cuentaSchema.loadClass(Cuenta);

const medioContactoSchema = new mongoose.Schema({
    tipo: { type: String, enum: Object.values(TipoMedioContacto), required: true },
    valor: { type: String, required: true },
}, { _id: false, id: false });

medioContactoSchema.loadClass(MedioContacto);

const personaColaboradoraSchema = new mongoose.Schema({
    nombreFantasia: String,
    nombre: { type: String, required: true },
    apellido: { type: String, required: true },
    pronombres: { type: String, enum: Object.values(Pronombres) },
    presentacion: String,
    cuentas: [cuentaSchema],
    habilidades: [{ type: mongoose.Schema.Types.ObjectId, ref: "Habilidad" }],
    mediosContacto: [medioContactoSchema],
    aceptaMensajeriaInterna: { type: Boolean, default: false },
    colaboraciones: [{ type: mongoose.Schema.Types.ObjectId, ref: "Colaboracion" }],
});

personaColaboradoraSchema.loadClass(PersonaColaboradora);

export const PersonaColaboradoraModelo = mongoose.model("PersonaColaboradora", personaColaboradoraSchema);
