import { createContext, useCallback, useEffect, useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import {
    actualizarCantidadItem,
    agregarItemCarrito,
    eliminarItemCarrito,
    obtenerCarrito,
} from '../services/carritoService';
import { calcularEnvio } from '../utils/envio';

// eslint-disable-next-line react-refresh/only-export-components
export const CartContext = createContext(null);

function extraerItems(data) {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.items)) return data.items;
    if (Array.isArray(data?.detalles)) return data.detalles;
    return [];
}

function obtenerPrecioItem(item) {
    return Number(item?.producto?.precio ?? item?.precioUnitario ?? item?.precio ?? 0);
}

export function CartProvider({ children }) {
    const { estaAutenticado } = useAuth();
    const [items, setItems] = useState([]);
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState('');

    const cargarCarrito = useCallback(async () => {
        if (!estaAutenticado) {
            setItems([]);
            setError('');
            setCargando(false);
            return;
        }

        setCargando(true);
        setError('');
        try {
            const data = await obtenerCarrito();
            setItems(extraerItems(data));
        } catch (err) {
            const msg =
                err.response?.data?.mensaje ||
                err.response?.data?.message ||
                'No se pudo cargar tu carrito. Intenta de nuevo.';
            setError(msg);
        } finally {
            setCargando(false);
        }
    }, [estaAutenticado]);

    useEffect(() => {
        if (!estaAutenticado) return;

        let cancelado = false;

        async function iniciar() {
            setCargando(true);
            setError('');
            try {
                const data = await obtenerCarrito();
                if (!cancelado) {
                    setItems(extraerItems(data));
                }
            } catch (err) {
                if (!cancelado) {
                    const msg =
                        err.response?.data?.mensaje ||
                        err.response?.data?.message ||
                        'No se pudo cargar tu carrito. Intenta de nuevo.';
                    setError(msg);
                }
            } finally {
                if (!cancelado) {
                    setCargando(false);
                }
            }
        }

        iniciar();

        return () => {
            cancelado = true;
        };
    }, [estaAutenticado]);

    async function agregarAlCarrito(productoId, cantidad = 1) {
        const data = await agregarItemCarrito(productoId, cantidad);
        const lista = extraerItems(data);

        if (lista.length > 0) {
            setItems(lista);
        } else {
            await cargarCarrito();
        }
    }

    async function actualizarCantidad(itemId, nuevaCantidad) {
        const data = await actualizarCantidadItem(itemId, nuevaCantidad);
        const lista = extraerItems(data);

        if (lista.length > 0) {
            setItems(lista);
        } else {
            setItems((previos) =>
                previos.map((item) =>
                    item.id === itemId ? { ...item, cantidad: nuevaCantidad } : item
                )
            );
        }
    }

    async function eliminarItem(itemId) {
        const data = await eliminarItemCarrito(itemId);
        const lista = extraerItems(data);

        if (Array.isArray(data?.items) || Array.isArray(data?.detalles) || Array.isArray(data)) {
            setItems(lista);
        } else {
            setItems((previos) => previos.filter((item) => item.id !== itemId));
        }
    }

    function limpiarCarritoLocal() {
        setItems([]);
        setError('');
    }

    const itemsActivos = estaAutenticado ? items : [];
    const cantidadTotal = itemsActivos.reduce(
        (acum, item) => acum + Number(item.cantidad || 0),
        0
    );
    const subtotal = itemsActivos.reduce(
        (acum, item) => acum + obtenerPrecioItem(item) * Number(item.cantidad || 0),
        0
    );
    const costoEnvio = calcularEnvio(subtotal);
    const total = subtotal + costoEnvio;

    const valor = {
        items: itemsActivos,
        cantidadTotal,
        subtotal,
        costoEnvio,
        total,
        cargando: estaAutenticado ? cargando : false,
        error: estaAutenticado ? error : '',
        cargarCarrito,
        agregarAlCarrito,
        actualizarCantidad,
        eliminarItem,
        limpiarCarritoLocal,
    };

    return (
        <CartContext.Provider value={valor}>
            {children}
        </CartContext.Provider>
    );
}