const pesos = new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2
});

// Formato de precio en MXN: 7499 → "$7,499"
export function formatearPrecio(valor) {
    return pesos.format(valor);
}
