"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

type RateLimitConfig = {
    maxRequests: number;
    windowSeconds: number;
    refillEnabled?: boolean;
};

type RateLimitState = {
    tokens: number;
    lastRefill: number; // No crítico en esta versión, mantenemos por compatibilidad
};

type TransactionLog = {
    id: string;
    timestamp: number;
    status: "success" | "blocked";
    latency: number;
};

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

export function RateLimitProvider({ children }: { children: React.ReactNode }) {
    // Estado inicial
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

    // 1. CONEXIÓN REAL AL STREAM DE DATOS (SSE)
    useEffect(() => {
        const eventSource = new EventSource("http://localhost:8000/stream-status");

        eventSource.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);

                // 1. Actualizar tokens
                setState(prev => ({
                    ...prev,
                    tokens: data.tokens
                }));

                // 2. NUEVO: Actualizar Configuración automáticamente si el servidor envía "max"
                // (Requiere que tu backend envíe "max" en el JSON del SSE)
                if (data.max !== undefined) {
                    setConfigState(prev => {
                        // Solo actualizamos si ha cambiado para evitar re-renders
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

    // 2. CONFIGURACIÓN: Enviamos cambios al servidor real
    const setConfig = useCallback(async (newConfig: RateLimitConfig) => {
        setConfigState(newConfig); // UI Optimista

        try {
            await fetch("http://localhost:8000/admin/set-limit", {
                method: "POST", // <--- ¡AQUÍ ESTABA EL FALLO!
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

    // 3. PETICIÓN: Golpeamos al API real
    const attemptRequest = useCallback(async () => {
        const start = Date.now();
        let success = false;
        let status: "success" | "blocked" = "blocked";

        try {
            // Llamada REAL al backend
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

        // Logging para la UI
        const end = Date.now();
        setLogs(prev => [{
            id: Math.random().toString(36).substring(7),
            timestamp: end,
            status,
            latency: end - start
        }, ...prev].slice(0, 50));

        return success;
    }, []);

    const clearLogs = () => setLogs([]);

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
