"use client";

import { useRateLimit } from "@/context/RateLimitContext";
import { useEffect, useState, useRef, useMemo } from "react";

export function TrafficMonitor() {
    const { state, config } = useRateLimit();

    // Inicializamos con 50 puntos a 0 para que la gráfica empiece "plana"
    // y no haga diagonales extrañas al principio.
    const [dataPoints, setDataPoints] = useState<{ t: number, v: number }[]>(
        Array(50).fill({ t: 0, v: 0 })
    );

    const prevMaxRef = useRef(config.maxRequests);
    const MAX_POINTS = 50;

    useEffect(() => {
        // Detectar cambio de escala drástico -> Limpiar gráfico para evitar picos visuales feos
        // si bajamos mucho el límite de golpe.
        if (prevMaxRef.current !== config.maxRequests) {
            // Opcional: Podríamos no limpiar si queremos ver la caída, 
            // pero limpiar es más limpio visualmente.
            // setDataPoints(Array(50).fill({ t: Date.now(), v: 0 })); 
            prevMaxRef.current = config.maxRequests;
        }

        setDataPoints(prev => {
            const now = Date.now();
            const currentVal = state.tokens ?? 0;
            const newPoint = { t: now, v: currentVal };

            // Añadir nuevo al final y quitar el primero (Shift)
            const newHistory = [...prev, newPoint];
            return newHistory.slice(newHistory.length - MAX_POINTS);
        });
    }, [state.tokens, config.maxRequests]);

    // Calcular máximo dinámico para el eje Y
    const maxValueInHistory = useMemo(() => Math.max(...dataPoints.map(p => p.v), 0), [dataPoints]);
    const yAxisMax = Math.max(config.maxRequests, maxValueInHistory, 1);

    // Generar path
    const getPath = (width: number, height: number) => {
        // No debería pasar con la inicialización, pero por seguridad
        if (dataPoints.length < 2) return { pathStr: "", lastX: 0, lastY: height };

        const stepX = width / (MAX_POINTS - 1);

        const points = dataPoints.map((p, i) => {
            // X: El punto 0 está en 0 (izquierda). El último está en width (derecha).
            const x = i * stepX;

            // Y: Invertido (0 arriba)
            // Usamos yAxisMax para que si hay picos antiguos altos, no se salgan
            const y = height - (p.v / yAxisMax) * height;
            return { x, y };
        });

        let path = `M ${points[0].x} ${points[0].y}`;

        // Usamos líneas rectas (L) para estilo "monitor técnico"
        for (let i = 1; i < points.length; i++) {
            path += ` L ${points[i].x} ${points[i].y}`;
        }

        return { pathStr: path, lastX: points[points.length - 1].x, lastY: points[points.length - 1].y };
    };

    const W = 300;
    const H = 100;
    const { pathStr } = getPath(W, H);

    // Cerrar área
    const areaPath = pathStr
        ? `${pathStr} L ${W} ${H} L 0 ${H} Z`
        : "";

    const currentTokens = state.tokens ?? 0;
    const isCritical = currentTokens === 0;
    const isLow = currentTokens < config.maxRequests * 0.3;
    const strokeColor = isCritical ? "#ef4444" : isLow ? "#f97316" : "#10b981";

    return (
        <div className="w-full h-48 bg-neutral-950/50 rounded-lg border border-neutral-800 relative overflow-hidden flex flex-col justify-between p-4 shadow-inner">

            {/* Grid de fondo */}
            <div className="absolute inset-0 opacity-10 pointer-events-none"
                style={{
                    backgroundImage: `linear-gradient(#333 1px, transparent 1px), linear-gradient(90deg, #333 1px, transparent 1px)`,
                    backgroundSize: '20px 20px'
                }}
            />

            {/* Header Info */}
            <div className="flex justify-between items-start z-10">
                <div>
                    <h3 className="text-xs font-bold text-neutral-400 uppercase tracking-wider">Token Bucket Level</h3>
                    <div className="flex items-baseline gap-1 mt-1">
                        <span className={`text-2xl font-mono font-bold transition-colors duration-300 ${isCritical ? "text-red-500" : "text-white"}`}>
                            {currentTokens.toFixed(1)}
                        </span>
                        <span className="text-xs text-neutral-600">/ {config.maxRequests} cap</span>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <span className="text-[10px] text-neutral-500 font-mono">LIVE FEED</span>
                    <div className="relative w-2 h-2">
                        <div className={`absolute inset-0 rounded-full animate-ping ${isCritical ? "bg-red-500" : "bg-emerald-500"}`}></div>
                        <div className={`relative w-2 h-2 rounded-full ${isCritical ? "bg-red-500" : "bg-emerald-500"}`}></div>
                    </div>
                </div>
            </div>

            {/* Gráfico SVG */}
            <div className="absolute inset-x-0 bottom-0 h-32 z-0">
                <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="w-full h-full overflow-visible">
                    <defs>
                        <linearGradient id="gradientArea" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor={strokeColor} stopOpacity="0.4" />
                            <stop offset="100%" stopColor={strokeColor} stopOpacity="0" />
                        </linearGradient>
                    </defs>

                    <path d={areaPath} fill="url(#gradientArea)" className="transition-all duration-300 ease-linear" />
                    <path d={pathStr} fill="none" stroke={strokeColor} strokeWidth="2" vectorEffect="non-scaling-stroke" className="transition-all duration-300 ease-linear" />
                </svg>
            </div>

            {/* Eje Y dinámico */}
            <div className="absolute right-2 top-12 bottom-2 flex flex-col justify-between text-[9px] text-neutral-600 font-mono z-10 pointer-events-none">
                <span>{Math.round(yAxisMax)}</span>
                <span>{Math.round(yAxisMax / 2)}</span>
                <span>0</span>
            </div>
        </div>
    );
}
