import { TipoColectivo } from "../Models/tipoColectivo.js";
import { RepositorioEnMemoria } from "./RepositorioEnMemoria.js";

export class TipoColectivoRepository extends RepositorioEnMemoria{

    constructor() {
        super();

        //Tipos de colectivo de ejemplo
        this.crear(new TipoColectivo("ONG"));
        this.crear(new TipoColectivo("COOPERATIVA"));
        this.crear(new TipoColectivo("ASOCIACION CIVIL"));
        this.crear(new TipoColectivo("FUNDACION"));
        this.crear(new TipoColectivo("CENTRO CULTURAL"));
        this.crear(new TipoColectivo("AGRUPACION ESTUDIANTIL"));
        this.crear(new TipoColectivo("SINDICATO"));
        this.crear(new TipoColectivo("GREMIO"));
    }
}