import { create } from 'zustand';

// ZUSTAND actua como el Observer en mi Frontend.
export const useInventarioStore = create((set) => ({
    stock: 20,
    mensaje: '',
    tipoAlerta: '',

    comprarProducto: async () => {
        try {
            const response = await fetch('/api/inventario/descontar/1?cantidad=1', {
                method: 'POST',
                headers: {
                    'Authorization': 'SmartLogix-Token-2024'
                }
            });

            if (response.ok) {
                set((state) => ({
                    stock: state.stock - 1,
                    mensaje: '¡Compra Exitosa!',
                    tipoAlerta: 'success'
                }));
            } else {
                set({
                    mensaje: 'Error: Stock insuficiente o producto no encontrado.',
                    tipoAlerta: 'danger'
                });
            }
        } catch (error) {
            // Este es el mensaje personalizado que querías
            set({
                mensaje: 'Error de conexión: ¡Recuerda escribir docker-compose up en la terminal! :D',
                tipoAlerta: 'danger'
            });
        }
    }
}));