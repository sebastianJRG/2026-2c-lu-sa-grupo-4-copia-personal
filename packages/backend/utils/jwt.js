import jwt from 'jsonwebtoken';

// Es crítico que en un entorno de producción estos valores provengan estrictamente
// de variables de entorno (.env) y posean una entropía alta.
const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET;
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET;
const ACCESS_EXPIRATION = process.env.JWT_ACCESS_EXPIRATION || '15m'; // Corta duración
const REFRESH_EXPIRATION = process.env.JWT_REFRESH_EXPIRATION || '7d'; // Larga duración

/**
 * Genera un token de acceso de corta duración.
 * @param {Object} payload - Datos a codificar (ej. id, rol, perfilId).
 * @returns {string} Token firmado.
 */
export function generarAccessToken(payload) {
    if (!ACCESS_SECRET) {
        throw new Error("JWT_ACCESS_SECRET no está definido en el entorno.");
    }
    return jwt.sign(payload, ACCESS_SECRET, { expiresIn: ACCESS_EXPIRATION });
}

/**
 * Genera un token de actualización de larga duración.
 * @param {Object} payload - Datos mínimos a codificar (ej. id).
 * @returns {string} Token firmado.
 */
export function generarRefreshToken(payload) {
    if (!REFRESH_SECRET) {
        throw new Error("JWT_REFRESH_SECRET no está definido en el entorno.");
    }
    return jwt.sign(payload, REFRESH_SECRET, { expiresIn: REFRESH_EXPIRATION });
}

/**
 * Verifica la validez y firma de un token.
 * Si el token es inválido o ha expirado, jwt.verify lanzará una excepción sincrónica
 * (TokenExpiredError o JsonWebTokenError) que debe ser capturada por tu middleware
 * o controlador para retornar un HTTP 401.
 * 
 * @param {string} token - El token a verificar.
 * @param {string} secret - La clave secreta con la que se asume fue firmado.
 * @returns {Object} El payload decodificado si es exitoso.
 */
export function verificarToken(token, secret) {
    if (!token) {
        throw new Error("Token no proporcionado");
    }
    if (!secret) {
        throw new Error("Secreto de verificación no proporcionado");
    }
    
    return jwt.verify(token, secret);
}