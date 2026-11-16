import mongoose from "mongoose";
import { PersonaColaboradora } from "../Models/personaColaboradora.js";
import { Cuenta } from "../Models/cuenta.js";
import { Pronombres } from "../Models/pronombres.js";
import { TipoCuenta } from "../Models/tipoCuenta.js";
import { medioContactoSchema } from "./medioContacto.js";
import "./habilidad.js";
import "./postulacion.js";

const cuentaSchema = new mongoose.Schema({
    nombreUsuario: { type: String, required: true },
    tipoCuenta: { type: String, enum: Object.values(TipoCuenta), required: true },
}, { _id: false, id: false });

cuentaSchema.loadClass(Cuenta);

const personaColaboradoraSchema = new mongoose.Schema({
    nombreFantasia: String,
    nombre: String,
    apellido: String,
    pronombres: { type: String, enum: Object.values(Pronombres) },
    presentacion: String,
    cuentas: [cuentaSchema],
    habilidades: [{ type: mongoose.Schema.Types.ObjectId, ref: "Habilidad" }],
    mediosContacto: [medioContactoSchema],
    aceptaMensajeriaInterna: { type: Boolean, default: false },
    postulaciones: [{ type: mongoose.Schema.Types.ObjectId, ref: "Postulacion" }],
    notificacionesRecibidas: [{ type: mongoose.Schema.Types.ObjectId, ref: "Notificacion" }],
    usuarioCreador: { type: mongoose.Schema.Types.ObjectId, ref: "Usuario" },
});

personaColaboradoraSchema.loadClass(PersonaColaboradora);

export const PersonaColaboradoraModelo = mongoose.model("PersonaColaboradora", personaColaboradoraSchema);
