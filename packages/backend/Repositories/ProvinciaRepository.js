import { Provincia } from "../Models/provincia.js";
import { RepositorioEnMemoria } from "./RepositorioEnMemoria.js";

export class ProvinciaRepository extends RepositorioEnMemoria{

    constructor() {
        super();

        // Provincias de ejemplo (Argentina)
        this.crear(new Provincia("BUENOS AIRES"));
        this.crear(new Provincia("CIUDAD AUTÓNOMA DE BUENOS AIRES"));
        this.crear(new Provincia("CÓRDOBA"));
        this.crear(new Provincia("SANTA FE"));
        this.crear(new Provincia("MENDOZA"));
        this.crear(new Provincia("TUCUMÁN"));
        this.crear(new Provincia("ENTRE RÍOS"));
        this.crear(new Provincia("SALTA"));
        this.crear(new Provincia("MISIONES"));
        this.crear(new Provincia("NEUQUÉN"));
        this.crear(new Provincia("RÍO NEGRO"));
        this.crear(new Provincia("CHUBUT"));
    }
}