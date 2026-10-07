import { Pais } from "../Models/pais.js";
import { RepositorioEnMemoria } from "./RepositorioEnMemoria.js";

export class PaisRepository extends RepositorioEnMemoria {

    constructor() {
        super();
    
        // Países de ejemplo
        this.crear(new Pais("ARGENTINA"));
        this.crear(new Pais("BRASIL"));
        this.crear(new Pais("URUGUAY"));
        this.crear(new Pais("CHILE"));
        this.crear(new Pais("PARAGUAY"));
        this.crear(new Pais("BOLIVIA"));
        this.crear(new Pais("PERU"));
        this.crear(new Pais("COLOMBIA"));
        this.crear(new Pais("MEXICO"));
        this.crear(new Pais("ESPAÑA"));
    }
}