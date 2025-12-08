"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

// --- Definiciones de Tipos (TypeScript) ---

/** Configuración del Rate Limiter (controlada desde el Dashboard). */
type RateLimitConfig = {
    maxRequests: number;  // Capacidad del bucket (Burst)
    windowSeconds: number; // Tiempo de expiración (Refill window)
    refillEnabled?: boolean; // Interruptor de recarga automática
};

/** Estado en tiempo real del usuario (sincronizado con Redis). */
type RateLimitState = {
    tokens: number;       // Tokens disponibles actualmente
    lastRefill: number;   // Timestamp de última actualización (Ref visual)
};

/** Registro de una petición individual para el log visual. */
type TransactionLog = {
    id: string;
    timestamp: number;
    status: "success" | "blocked";
    latency: number;
};

/** Interfaz pública del Contexto. */
type RateLimitContextType = {
    config: RateLimitConfig;
    setConfig: (config: RateLimitConfig) => void;
    state: RateLimitState;
    logs: TransactionLog[];
    attemptRequest: () => Promise<boolean>;
    clearLogs: () => void;
    resetQuota: () => void;
};

const RateLimitContext = createContext<RateLimitContextType | undefined>(undefined);

/**
 * Proveedor de Contexto Global.
 * 
 * Maneja la lógica de conexión SSE con el backend y expone las funciones
 * para modificar la configuración y realizar peticiones de prueba.
 */
export function RateLimitProvider({ children }: { children: React.ReactNode }) {

    // Configuración local optimista (se sobrescribe si el servidor manda otra)
    const [config, setConfigState] = useState<RateLimitConfig>({
        maxRequests: 10,
        windowSeconds: 60,
        refillEnabled: true,
    });

    const [state, setState] = useState<RateLimitState>({
        tokens: 10,
        lastRefill: Date.now(),
    });

    const [logs, setLogs] = useState<TransactionLog[]>([]);

    /**
     * Efecto: Conexión Server-Sent Events (SSE).
     * 
     * Se suscribe al endpoint /stream-status del backend.
     * Escucha eventos en tiempo real para mantener la UI sincronizada
     * entre múltiples pestañas (Dashboard y Playground).
     */
    useEffect(() => {
        const eventSource = new EventSource("http://localhost:8000/stream-status");

        eventSource.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);

                // 1. Sincronizar tokens (La gráfica se mueve aquí)
                setState(prev => ({
                    ...prev,
                    tokens: data.tokens
                }));

                // 2. Sincronizar Configuración (El texto 'Capacity' cambia aquí)
                // Si el servidor nos informa de un cambio de límite (ej. desde otra pestaña),
                // actualizamos nuestro estado local.
                if (data.max !== undefined) {
                    setConfigState(prev => {
                        if (prev.maxRequests !== data.max) {
                            return { ...prev, maxRequests: data.max };
                        }
                        return prev;
                    });
                }

            } catch (e) {
                console.error("Error parsing SSE", e);
            }
        };

        return () => eventSource.close();
    }, []);

    /**
     * Envía la nueva configuración al Backend.
     * Usa actualización optimista para respuesta inmediata en UI.
     */
    const setConfig = useCallback(async (newConfig: RateLimitConfig) => {
        setConfigState(newConfig);

        try {
            await fetch("http://localhost:8000/admin/set-limit", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    user_ip: "127.0.0.1",
                    new_limit: newConfig.maxRequests,
                    window_seconds: newConfig.windowSeconds,
                    refill_enabled: newConfig.refillEnabled
                })
            });
        } catch (e) {
            console.error("Error updating config:", e);
        }
    }, []);

    /**
     * Realiza una petición de prueba al endpoint protegido.
     * Retorna true si fue exitosa (200), false si fue bloqueada (429).
     */
    const attemptRequest = useCallback(async () => {
        const start = Date.now();
        let success = false;
        let status: "success" | "blocked" = "blocked";

        try {
            const res = await fetch("http://localhost:8000/api/data");

            if (res.ok) {
                success = true;
                status = "success";
            } else if (res.status === 429) {
                success = false;
                status = "blocked";
            }
        } catch (e) {
            console.error("Error de conexión", e);
        }

        // Registrar transacción en el log visual
        const end = Date.now();
        setLogs(prev => [{
            id: Math.random().toString(36).substring(7),
            timestamp: end,
            status,
            latency: end - start
        }, ...prev].slice(0, 50)); // Mantenemos solo los últimos 50 logs

        return success;
    }, []);

    const clearLogs = () => setLogs([]);

    /**
     * Botón de Pánico: Borra la clave de Redis para desbloquear al usuario inmediatamente.
     */
    const resetQuota = useCallback(async () => {
        try {
            await fetch("http://localhost:8000/admin/reset-quota", { method: "POST" });
        } catch (e) {
            console.error("Error reset", e);
        }
    }, []);

    return (
        <RateLimitContext.Provider
            value={{
                config,
                setConfig,
                state,
                logs,
                attemptRequest,
                clearLogs,
                resetQuota
            }}
        >
            {children}
        </RateLimitContext.Provider>
    );
}

export function useRateLimit() {
    const context = useContext(RateLimitContext);
    if (context === undefined) {
        throw new Error("useRateLimit must be used within a RateLimitProvider");
    }
    return context;
}
