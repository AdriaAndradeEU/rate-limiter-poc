"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useRateLimit } from "@/context/RateLimitContext";

export function TokenBucketViz() {
    const { state, config } = useRateLimit();

    // Create an array of token objects based on the count for rendering.
    // We use stable IDs where possible or index fallback to avoid excessive re-renders,
    // but for a simple "pile" of tokens, index is okay if we handle it right.
    // Better: Create identifiable tokens.
    const tokens = Array.from({ length: Math.floor(state.tokens) }, (_, i) => ({ id: `token-${i}` }));

    return (
        <div className="relative w-full max-w-[200px] h-[300px] mx-auto">
            {/* Bucket Container */}
            <div className="absolute inset-0 border-l-4 border-r-4 border-b-4 border-neutral-700/50 rounded-b-xl bg-neutral-900/30 backdrop-blur-sm overflow-hidden">
                {/* Water/Liquid Level Backing (Optional) */}
                <motion.div
                    className="absolute bottom-0 left-0 right-0 bg-blue-900/20"
                    animate={{ height: `${(state.tokens / config.maxRequests) * 100}%` }}
                    transition={{ type: "spring", stiffness: 50, damping: 20 }}
                />

                {/* Tokens */}
                <div className="absolute bottom-4 left-0 right-0 flex flex-wrap-reverse justify-center gap-2 px-4 pb-2 content-start h-full">
                    <AnimatePresence>
                        {tokens.map((token) => (
                            <motion.div
                                key={token.id}
                                layout
                                initial={{ opacity: 0, y: -50, scale: 0 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                exit={{ opacity: 0, scale: 0, transition: { duration: 0.2 } }}
                                transition={{ type: "spring", stiffness: 300, damping: 25 }}
                                className="w-6 h-6 rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.6)]"
                            />
                        ))}
                    </AnimatePresence>
                </div>
            </div>

            {/* Bucket Label */}
            <div className="absolute -bottom-8 w-full text-center text-xs text-neutral-500 font-mono uppercase tracking-widest">
                Capacity: {config.maxRequests}
            </div>
        </div>
    );
}
