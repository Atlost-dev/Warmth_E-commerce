export const COSTO_ENVIO = 99;
export const UMBRAL_ENVIO_GRATIS = 999;

//Envio de $99 si el subtotal es menor a $999; gratis a partir de $999
export function calcularEnvio(subtotal) {
    if (subtotal <= 0 || subtotal >= UMBRAL_ENVIO_GRATIS) {
        return 0;
    }

    return COSTO_ENVIO;
}

export function calcularFaltanteEnvioGratis(subtotal) {
    return Math.max(UMBRAL_ENVIO_GRATIS - subtotal, 0);
}