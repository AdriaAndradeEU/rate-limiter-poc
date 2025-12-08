"use client";

import { useRateLimit } from "@/context/RateLimitContext";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { TrafficMonitor } from "@/components/ui/TrafficMonitor";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ArrowLeft, Settings, Activity, RefreshCw } from "lucide-react";

/**
 * Página del Dashboard (Panel de Control).
 * 
 * Permite al administrador ajustar los parámetros del algoritmo Token Bucket
 * en tiempo real y observar el impacto inmediato en el tráfico.
 * 
 * Funcionalidades:
 * - Ajuste de Capacidad (Burst Limit).
 * - Ajuste de Ventana de Tiempo (Refill Speed).
 * - Interruptor de Auto-Refill.
 * - Monitorización en vivo (Gráfica y Métricas).
 */
export default function DashboardPage() {
    // Obtenemos el estado y las funciones de control del contexto global
    const { config, setConfig, state, resetQuota } = useRateLimit();

    /**
     * Alterna el estado de recarga automática.
     * Maneja el caso 'undefined' por seguridad (default a true).
     */
    const toggleRefill = () => {
        setConfig({
            ...config,
            refillEnabled: config.refillEnabled === undefined ? false : !config.refillEnabled
        });
    };

    return (
        <div className="min-h-screen p-8 flex flex-col gap-8 max-w-4xl mx-auto">

            {/* Header con Estado del Sistema */}
            <header className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link href="/">
                        <Button variant="ghost" size="icon">
                            <ArrowLeft className="w-5 h-5" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-violet-400">
                            Control Room
                        </h1>
                        <p className="text-neutral-500">System Administrator Dashboard</p>
                    </div>
                </div>

                {/* Indicador de Estado (Semáforo) */}
                <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${state.tokens > 0 ? 'bg-emerald-500 shadow-[0_0_10px_#10b981]' : 'bg-red-500 shadow-[0_0_10px_#ef4444]'}`} />
                    <span className="text-sm font-mono text-neutral-400">{state.tokens > 0 ? 'SYSTEM OPERATIONAL' : 'THROTTLING ACTIVE'}</span>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                {/* --- Panel de Configuración --- */}
                <Card className="md:col-span-1 border-blue-500/20">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Settings className="w-5 h-5 text-blue-400" />
                            Configuration
                        </CardTitle>
                        <CardDescription>Adjust rate limit parameters in real-time</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">

                        {/* Slider: Capacidad Máxima (Burst) */}
                        <div className="space-y-2">
                            <div className="flex justify-between items-center">
                                <label className="text-sm font-medium text-neutral-300">Burst Capacity (Tokens)</label>
                                <span className="font-mono text-xl text-blue-400">{config.maxRequests}</span>
                            </div>
                            <input
                                type="range"
                                min="1"
                                max="50"
                                value={config.maxRequests}
                                // Importante: parseInt para asegurar que enviamos números al backend
                                onChange={(e) => setConfig({ ...config, maxRequests: parseInt(e.target.value) })}
                                className="w-full h-2 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-blue-500"
                            />
                            <p className="text-xs text-neutral-500">Maximum number of concurrent requests allowed.</p>
                        </div>

                        {/* Slider: Ventana de Tiempo */}
                        <div className="space-y-2">
                            <div className="flex justify-between items-center">
                                <label className="text-sm font-medium text-neutral-300">Refill Window (Seconds)</label>
                                <span className="font-mono text-xl text-violet-400">{config.windowSeconds}s</span>
                            </div>
                            <input
                                type="range"
                                min="1"
                                max="60"
                                value={config.windowSeconds}
                                onChange={(e) => setConfig({ ...config, windowSeconds: parseInt(e.target.value) })}
                                className="w-full h-2 bg-neutral-800 rounded-lg appearance-none cursor-pointer accent-violet-500"
                            />
                            <p className="text-xs text-neutral-500">Duration to fully refill the bucket.</p>
                        </div>

                        {/* Switch: Auto-Refill */}
                        <div className="flex items-center justify-between p-3 rounded-lg bg-neutral-900/50 border border-neutral-800">
                            <div className="space-y-0.5">
                                <label className="text-sm font-medium text-neutral-300">Auto-Refill</label>
                                <p className="text-xs text-neutral-500">
                                    {config.refillEnabled !== false ? "Tokens regenerate automatically" : "Fixed quota mode (No refill)"}
                                </p>
                            </div>

                            {/* Interruptor Visual Personalizado */}
                            <div
                                className={`w-12 h-6 rounded-full p-1 cursor-pointer transition-colors border ${config.refillEnabled !== false
                                    ? 'bg-emerald-500/20 border-emerald-500/50'
                                    : 'bg-neutral-800 border-neutral-700'
                                    }`}
                                onClick={toggleRefill}
                            >
                                <div className={`w-4 h-4 rounded-full shadow-sm transition-transform duration-200 ${config.refillEnabled !== false
                                    ? 'translate-x-6 bg-emerald-400'
                                    : 'translate-x-0 bg-neutral-400'
                                    }`} />
                            </div>
                        </div>

                        {/* Resumen de Tasa (Rate Calculation) */}
                        <div className="p-4 rounded bg-blue-900/10 border border-blue-900/30">
                            <div className="text-xs text-blue-300 font-mono flex justify-between items-center">
                                <span>REFILL RATE:</span>
                                <span>
                                    {config.refillEnabled !== false
                                        ? `${(config.maxRequests / config.windowSeconds).toFixed(2)} tokens/sec`
                                        : "DISABLED"}
                                </span>
                            </div>
                        </div>

                    </CardContent>
                </Card>

                {/* --- Panel de Monitorización --- */}
                <Card className="md:col-span-1 border-violet-500/20">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Activity className="w-5 h-5 text-violet-400" />
                            Traffic Overview
                        </CardTitle>
                        <CardDescription>Real-time request processing monitoring</CardDescription>
                    </CardHeader>
                    <CardContent>
                        {/* Gráfica SVG */}
                        <TrafficMonitor />

                        {/* Métricas Numéricas */}
                        <div className="mt-4 grid grid-cols-2 gap-4">
                            <div className="p-3 bg-neutral-900/50 rounded border border-neutral-800 text-center">
                                <div className="text-xs text-neutral-500 mb-1">AVAILABLE TOKENS</div>
                                <div className={`text-2xl font-mono ${state.tokens > 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                                    {state.tokens.toFixed(1)}
                                </div>
                            </div>
                            <div className="p-3 bg-neutral-900/50 rounded border border-neutral-800 text-center">
                                <div className="text-xs text-neutral-500 mb-1">WINDOW</div>
                                <div className="text-2xl font-mono text-neutral-300">{config.windowSeconds}s</div>
                            </div>
                        </div>

                        {/* Botón de Emergencia (Reset Manual) */}
                        {config.refillEnabled === false && (
                            <div className="mt-4">
                                <Button
                                    variant="outline"
                                    className="w-full border-red-500/30 hover:bg-red-500/10 text-red-400"
                                    onClick={() => resetQuota && resetQuota()}
                                >
                                    <RefreshCw className="w-4 h-4 mr-2" />
                                    Manual Quota Reset
                                </Button>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
