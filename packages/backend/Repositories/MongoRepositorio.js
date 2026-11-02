import { isValidObjectId } from "mongoose";

export class MongoRepositorio {

    constructor(modelo, populate = []) {
        this.modelo = modelo;
        this.populate = populate;
    }

    async crear(elemento) {
        const creado = await this.modelo.create(elemento);
        return this.buscarPorId(creado.id);
    }

    async buscarPorId(id) {
        if (!isValidObjectId(id)) return null;
        return this.modelo.findById(id).populate(this.populate);
    }

    async obtenerTodos() {
        return this.modelo.find().populate(this.populate);
    }

    async buscarUno(filtro) {
        return this.modelo.findOne(filtro).populate(this.populate);
    }

    async actualizar(elemento) {
        await elemento.save();
        return this.buscarPorId(elemento.id);
    }

    async eliminar(id) {
        if (!isValidObjectId(id)) return null;
        return this.modelo.findByIdAndDelete(id);
    }

    async sembrarSiVacio(elementos) {
        if (await this.modelo.countDocuments() > 0) return;
        await this.modelo.insertMany(elementos);
    }

    async buscarPorFiltro(filtro) {
        return this.modelo.find(filtro).populate(this.populate);
    }
}
