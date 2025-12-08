"use client";

import { useRateLimit } from "@/context/RateLimitContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TokenBucketViz } from "@/components/ui/TokenBucketViz";
import { ArrowLeft, Trash2, Zap } from "lucide-react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";

/**
 * Página de Playground (Zona de Pruebas).
 * 
 * Permite al usuario simular tráfico hacia la API protegida para probar
 * la eficacia de la configuración de Rate Limiting.
 * 
 * Incluye:
 * - Visualizador del Token Bucket (estado actual).
 * - Botón de acción para enviar peticiones asíncronas.
 * - Log de transacciones en tiempo real con latencia y código de estado.
 */
export default function PlaygroundPage() {
    // Consumimos el contexto global para interactuar con la API
    const { attemptRequest, logs, clearLogs } = useRateLimit();
    const [isRequesting, setIsRequesting] = useState(false);

    /**
     * Manejador del botón de petición.
     * Envía una solicitud real al backend y gestiona el estado de carga (loading state)
     * para la animación del botón.
     */
    const handleRequest = async () => {
        setIsRequesting(true);
        // attemptRequest() devuelve true/false según si fue 200 o 429
        await attemptRequest();
        setIsRequesting(false);
    };

    return (
        <div className="min-h-screen p-8 flex flex-col gap-8 max-w-4xl mx-auto">

            {/* --- Header de Navegación --- */}
            <header className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link href="/">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="w-5 h-5" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 to-cyan-400">
                            Playground
                        </h1>
                        <p className="text-neutral-500">Rate Limiter Simulation Test</p>
                    </div>
                </div>
                <Button variant="outline" size="sm" onClick={clearLogs} className="gap-2">
                    <Trash2 className="w-4 h-4" /> Clear Logs
                </Button>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 h-[600px]">

                {/* --- Columna Izquierda: Visualizador y Acción --- */}
                <div className="flex flex-col gap-8 items-center justify-center p-8 rounded-xl bg-neutral-900/50 border border-neutral-800">

                    {/* Componente Visual del Cubo */}
                    <TokenBucketViz />

                    <div className="mt-8 w-full max-w-xs">
                        {/* Botón con animación de pulsación (scale) */}
                        <motion.div
                            whileTap={{ scale: 0.95 }}
                            animate={isRequesting ? { scale: [1, 1.05, 1] } : {}}
                        >
                            <Button
                                className="w-full py-8 text-lg font-bold tracking-wider relative overflow-hidden group"
                                size="lg"
                                onClick={handleRequest}
                                variant="neon" // Variante personalizada brillante
                            >
                                <span className="relative z-10 flex items-center justify-center gap-2">
                                    <Zap className="w-5 h-5" /> SEND REQUEST
                                </span>
                                {/* Efecto Glow al hacer hover */}
                                <div className="absolute inset-0 bg-primary/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                            </Button>
                        </motion.div>
                        <p className="text-center mt-4 text-xs text-neutral-500">
                            Click repeatedly to test the limit
                        </p>
                    </div>
                </div>

                {/* --- Columna Derecha: Log de Transacciones --- */}
                <div className="flex flex-col gap-4 p-4 rounded-xl bg-neutral-900/50 border border-neutral-800 h-full overflow-hidden">
                    <h3 className="text-neutral-400 text-sm font-medium uppercase tracking-wider mb-2">Transaction Log</h3>

                    <div className="flex-1 overflow-y-auto space-y-2 pr-2 scrollbar-thin scrollbar-thumb-neutral-700">
                        {/* AnimatePresence permite animar elementos cuando se eliminan del DOM */}
                        <AnimatePresence initial={false}>

                            {/* Estado vacío */}
                            {logs.length === 0 && (
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    className="text-center text-neutral-600 py-10"
                                >
                                    No requests yet.
                                </motion.div>
                            )}

                            {/* Lista de Logs animada */}
                            {logs.map((log) => (
                                <motion.div
                                    key={log.id}
                                    layout // Anima el reordenamiento de la lista
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    className="flex items-center justify-between p-3 rounded bg-black/40 border border-neutral-800 text-sm"
                                >
                                    <div className="flex items-center gap-3">
                                        <span className="font-mono text-neutral-500 text-xs">
                                            {new Date(log.timestamp).toLocaleTimeString().split(' ')[0]}
                                        </span>
                                        <span className="font-mono text-xs opacity-50">#{log.id}</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="text-xs text-neutral-500">{log.latency}ms</span>
                                        {/* Badge visual para estado HTTP */}
                                        <Badge variant={log.status === "success" ? "success" : "error"}>
                                            {log.status === "success" ? "200 OK" : "429 BLOCKED"}
                                        </Badge>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </div>
    );
}
