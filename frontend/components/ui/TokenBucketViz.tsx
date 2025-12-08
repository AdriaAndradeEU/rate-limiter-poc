"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useRateLimit } from "@/context/RateLimitContext";

/**
 * Visualizador del Token Bucket (El Cubo de Agua).
 * 
 * Muestra una representación gráfica del algoritmo:
 * - Un cubo con capacidad finita (height).
 * - Tokens (bolas) que caen dentro.
 * - Nivel de líquido que sube/baja representando el % de uso.
 */
export function TokenBucketViz() {
    const { state, config } = useRateLimit();

    // Calculamos tokens seguros para renderizar (evitar negativos o NaN)
    const safeTokens = Math.max(0, Math.floor(state.tokens ?? 0));

    // Generamos un array estable de IDs para que Framer Motion anime cada bola individualmente
    const tokens = Array.from({ length: safeTokens }, (_, i) => ({ id: `token-${i}` }));

    // Porcentaje de llenado del líquido de fondo (0% a 100%)
    const fillPercentage = Math.min(100, Math.max(0, (state.tokens / config.maxRequests) * 100));

    return (
        <div className="relative w-full max-w-[200px] h-[300px] mx-auto">
            {/* Contenedor del Cubo (Bordes y fondo) */}
            <div className="absolute inset-0 border-l-4 border-r-4 border-b-4 border-neutral-700/50 rounded-b-xl bg-neutral-900/30 backdrop-blur-sm overflow-hidden z-10">

                {/* Nivel de Líquido (Fondo azul animado) */}
                <motion.div
                    className="absolute bottom-0 left-0 right-0 bg-blue-500/20"
                    animate={{ height: `${fillPercentage}%` }}
                    transition={{ type: "spring", stiffness: 50, damping: 20 }}
                />

                {/* Área de Tokens (Las bolas cyan) */}
                {/* flex-wrap-reverse hace que se apilen desde abajo hacia arriba */}
                <div className="absolute bottom-4 left-0 right-0 flex flex-wrap-reverse justify-center gap-2 px-4 pb-2 content-start h-full pointer-events-none">
                    <AnimatePresence mode="popLayout">
                        {tokens.map((token) => (
                            <motion.div
                                key={token.id}
                                layout
                                // Animación de entrada: cae desde arriba (-50px) y escala de 0 a 1
                                initial={{ opacity: 0, y: -50, scale: 0 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                // Animación de salida: desaparece suavemente
                                exit={{ opacity: 0, scale: 0, transition: { duration: 0.2 } }}
                                transition={{ type: "spring", stiffness: 300, damping: 25 }}
                                className="w-6 h-6 rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.6)] border border-cyan-200/50"
                            />
                        ))}
                    </AnimatePresence>
                </div>
            </div>

            {/* Etiqueta de Capacidad (Se actualiza vía SSE/Contexto) */}
            <div className="absolute -bottom-8 w-full text-center text-xs text-neutral-500 font-mono uppercase tracking-widest">
                Capacity: {config.maxRequests}
            </div>
        </div>
    );
}
