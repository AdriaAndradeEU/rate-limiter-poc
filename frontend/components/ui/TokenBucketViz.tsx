"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useRateLimit } from "@/context/RateLimitContext";

export function TokenBucketViz() {
    const { state, config } = useRateLimit();

    // Aseguramos que no renderizamos más tokens de los posibles visualmente ni números negativos
    const safeTokens = Math.max(0, Math.floor(state.tokens ?? 0));

    // Creamos los tokens para el renderizado
    const tokens = Array.from({ length: safeTokens }, (_, i) => ({ id: `token-${i}` }));

    // Cálculo del porcentaje de líquido (topeado al 100%)
    const fillPercentage = Math.min(100, Math.max(0, (state.tokens / config.maxRequests) * 100));

    return (
        <div className="relative w-full max-w-[200px] h-[300px] mx-auto">
            {/* Bucket Container */}
            <div className="absolute inset-0 border-l-4 border-r-4 border-b-4 border-neutral-700/50 rounded-b-xl bg-neutral-900/30 backdrop-blur-sm overflow-hidden z-10">

                {/* Water/Liquid Level Backing */}
                <motion.div
                    className="absolute bottom-0 left-0 right-0 bg-blue-500/20"
                    animate={{ height: `${fillPercentage}%` }}
                    transition={{ type: "spring", stiffness: 50, damping: 20 }}
                />

                {/* Tokens */}
                <div className="absolute bottom-4 left-0 right-0 flex flex-wrap-reverse justify-center gap-2 px-4 pb-2 content-start h-full pointer-events-none">
                    <AnimatePresence mode="popLayout">
                        {tokens.map((token) => (
                            <motion.div
                                key={token.id}
                                layout
                                initial={{ opacity: 0, y: -50, scale: 0 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, scale: 0, transition: { duration: 0.2 } }}
                                transition={{ type: "spring", stiffness: 300, damping: 25 }}
                                className="w-6 h-6 rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.6)] border border-cyan-200/50"
                            />
                        ))}
                    </AnimatePresence>
                </div>
            </div>

            {/* Bucket Label - Ahora se actualizará si aplicas el paso 2 */}
            <div className="absolute -bottom-8 w-full text-center text-xs text-neutral-500 font-mono uppercase tracking-widest">
                Capacity: {config.maxRequests}
            </div>
        </div>
    );
}
