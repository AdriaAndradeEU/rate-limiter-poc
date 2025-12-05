"use client";

import { useEffect, useState, useRef } from "react";
import { useRateLimit } from "@/context/RateLimitContext";
import { motion } from "framer-motion";

export function TrafficMonitor() {
    const { logs } = useRateLimit();
    // We want to visualize requests per second.
    // A simple way is to count logs in the last N seconds chunks.

    const [dataPoints, setDataPoints] = useState<number[]>(new Array(20).fill(0)); // Last 20 seconds

    useEffect(() => {
        const interval = setInterval(() => {
            const now = Date.now();
            // Count requests in the last 1 second
            const count = logs.filter(l => l.timestamp > now - 1000).length;

            setDataPoints(prev => [...prev.slice(1), count]);
        }, 1000);

        return () => clearInterval(interval);
    }, [logs]);

    // Max value for scaling
    const max = Math.max(10, ...dataPoints);

    return (
        <div className="w-full h-[150px] bg-neutral-900/50 rounded-lg border border-neutral-800 p-4 flex items-end gap-1 overflow-hidden relative">
            <div className="absolute top-2 left-2 text-xs text-neutral-500 font-mono">
                LIVE TRAFFIC (REQ/SEC)
            </div>

            {dataPoints.map((value, i) => {
                const height = (value / max) * 100;
                return (
                    <motion.div
                        key={i}
                        initial={{ height: 0 }}
                        animate={{ height: `${Math.max(4, height)}%` }} // Min height 4% for visibility
                        className={`flex-1 rounded-t-sm ${value > 5 ? 'bg-red-500/60' : 'bg-emerald-500/60'}`}
                        transition={{ type: "spring", stiffness: 100 }}
                    />
                );
            })}
        </div>
    );
}
