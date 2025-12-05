"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

type RateLimitConfig = {
    maxRequests: number;
    windowSeconds: number;
};

type RateLimitState = {
    tokens: number;
    lastRefill: number;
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
};

const RateLimitContext = createContext<RateLimitContextType | undefined>(undefined);

export function RateLimitProvider({ children }: { children: React.ReactNode }) {
    const [config, setConfig] = useState<RateLimitConfig>({
        maxRequests: 10,
        windowSeconds: 10,
    });

    const [state, setState] = useState<RateLimitState>({
        tokens: 10,
        lastRefill: Date.now(),
    });

    const [logs, setLogs] = useState<TransactionLog[]>([]);

    // Refill logic (Token Bucket Algorithm)
    useEffect(() => {
        const interval = setInterval(() => {
            setState((prev) => {
                const now = Date.now();
                const timePassed = (now - prev.lastRefill) / 1000; // seconds
                const refillRate = config.maxRequests / config.windowSeconds; // tokens per second
                const tokensToAdd = timePassed * refillRate;

                const newTokens = Math.min(config.maxRequests, prev.tokens + tokensToAdd);

                return {
                    tokens: newTokens,
                    lastRefill: now,
                };
            });
        }, 100); // Check every 100ms for smooth UI updates

        return () => clearInterval(interval);
    }, [config]);

    const attemptRequest = useCallback(async () => {
        return new Promise<boolean>((resolve) => {
            // Simulate network latency (20-100ms)
            const latency = Math.floor(Math.random() * 80) + 20;

            setTimeout(() => {
                let success = false;

                setState((prev) => {
                    if (prev.tokens >= 1) {
                        success = true;
                        return { ...prev, tokens: prev.tokens - 1 };
                    }
                    // Blocked
                    success = false;
                    return prev; // No change
                });

                // Add log
                setLogs(prev => [{
                    id: Math.random().toString(36).substring(7),
                    timestamp: Date.now(),
                    status: (success ? "success" : "blocked") as "success" | "blocked",
                    latency
                }, ...prev].slice(0, 50)); // Keep last 50 logs

                resolve(success);
            }, latency);
        });
    }, []);

    const clearLogs = () => setLogs([]);

    return (
        <RateLimitContext.Provider
            value={{
                config,
                setConfig,
                state,
                logs,
                attemptRequest,
                clearLogs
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
