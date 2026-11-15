import { Habilidad } from "../Models/habilidad.js";
import { HabilidadModelo } from "../Schemas/habilidad.js";
import { MongoRepositorio } from "./MongoRepositorio.js";

export class HabilidadRepository extends MongoRepositorio {

    constructor() {
        super(HabilidadModelo);
    }

    async buscarPorCodigo(codigo) {
        return this.buscarUno({ codigo });
    }

    async sembrar() {
        await this.sembrarSiVacio([
            Habilidad.desdeTitulo("Desarrollo Web React", "Desarrollo de interfaces web con React"),
            Habilidad.desdeTitulo("Desarrollo Backend Node", "Desarrollo de APIs y servicios con Node.js"),
            Habilidad.desdeTitulo("Bases de Datos MongoDB", "Modelado y consultas en MongoDB"),
            Habilidad.desdeTitulo("Testing E2E con Cypress", "Pruebas end-to-end de aplicaciones web con Cypress"),
            Habilidad.desdeTitulo("Uso de Soap UI", "Pruebas de servicios web con Soap UI"),
            Habilidad.desdeTitulo("Conocimientos de Pandas", "Análisis y procesamiento de datos con Pandas"),
        ]);
    }
}
