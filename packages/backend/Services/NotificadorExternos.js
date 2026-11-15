import { TipoMedioContacto } from "../Models/tipoMedioContacto.js";

/**
 * Canales de notificación externa.
 *
 * Este módulo define una interfaz común para cada canal soportado (EMAIL,
 * WHATSAPP, SMS). La versión actual es un mock rápido: no contacta a ningún
 * proveedor, solo registra lo que se hubiera enviado en `registroExternos.envíos`
 * para poder verificarlo en pruebas y logs.
 *
 * La firma de `enviar` es la misma que usarían los proveedores reales, de modo
 * que luego se pueden reemplazar las implementaciones sin tocar el servicio de
 * notificaciones ni la validación de `mediosContacto`.
 */
export const registroExternos = {
    /** Registro de todo lo que el mock "envió" (tipo, destinatario, contenido, notificación). */
    envíos: [],
};

const canales = {
    [TipoMedioContacto.EMAIL]: {
        descripcion: "Correo electrónico",
        enviar: ({ medio, notificacion }) => {
            registroExternos.envíos.push({
                tipo: medio.tipo,
                valor: medio.valor,
                contenido: notificacion.contenido,
                notificacionId: notificacion.id,
            });
            return { enviada: true };
        },
    },
    [TipoMedioContacto.WHATSAPP]: {
        descripcion: "WhatsApp",
        enviar: ({ medio, notificacion }) => {
            registroExternos.envíos.push({
                tipo: medio.tipo,
                valor: medio.valor,
                contenido: notificacion.contenido,
                notificacionId: notificacion.id,
            });
            return { enviada: true };
        },
    },
    [TipoMedioContacto.SMS]: {
        descripcion: "SMS",
        enviar: ({ medio, notificacion }) => {
            registroExternos.envíos.push({
                tipo: medio.tipo,
                valor: medio.valor,
                contenido: notificacion.contenido,
                notificacionId: notificacion.id,
            });
            return { enviada: true };
        },
    },
};

/**
 * Envia la notificación a los canales externos configurados para una
 * persona colaboradora.
 *
 * @param {Array<{tipo: string, valor: string}>} medios Medios de contacto de la
 * persona colaboradora.
 * @param {import("../Models/notificacion.js").Notificacion} notificacion
 *      Notificación recién creada (debe tener `id` ya asignado).
 * @returns {Array<{tipo: string, valor: string}>} Lista de medios que se
 * enviaron (sin duplicados).
 */
export function enviarExternos(medios, notificacion) {
    const usados = [];

    for (const medio of medios) {
        const canal = canales[medio.tipo];
        if (!canal) {
            // Canal desconocido: no se envía y no se interrumpe el flujo.
            continue;
        }

        // Evita enviar dos veces al mismo destinatario en una misma
        // notificación.
        if (usados.some((medioUtilizado) => medioUtilizado.valor === medio.valor)) {
            continue;
        }

        const resultado = canal.enviar({ medio, notificacion });
        if (resultado.enviada) {
            usados.push({ tipo: medio.tipo, valor: medio.valor });
        }
    }

    return usados;
}
