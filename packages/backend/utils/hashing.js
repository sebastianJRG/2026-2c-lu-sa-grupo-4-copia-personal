import bcrypt from 'bcrypt';

const RONDAS_SAL_POR_DEFECTO = 10;

/**
 * Hashea una contraseña en texto plano.
 * 
 * @param {string} contraseniaPlana - La contraseña sin cifrar.
 * @param {number} [rondasSal=10] - El factor de costo para el algoritmo. 
 *                                  A mayor número, más seguro pero más lento.
 * @returns {Promise<string>} - La contraseña cifrada (hash).
 */
export async function hashearContrasenia(contraseniaPlana, rondasSal = RONDAS_SAL_POR_DEFECTO) {
    if (!contraseniaPlana) {
        throw new Error("La contraseña no puede estar vacía");
    }
    return await bcrypt.hash(contraseniaPlana, rondasSal);
}

/**
 * Compara una contraseña en texto plano contra un hash.
 * 
 * @param {string} contraseniaPlana - La contraseña ingresada por el usuario.
 * @param {string} contraseniaHasheada - El hash almacenado en la base de datos.
 * @returns {Promise<boolean>} - True si coinciden, False en caso contrario.
 */
export async function verificarContrasenia(contraseniaPlana, contraseniaHasheada) {
    if (!contraseniaPlana || !contraseniaHasheada) {
        return false;
    }
    return await bcrypt.compare(contraseniaPlana, contraseniaHasheada);
}