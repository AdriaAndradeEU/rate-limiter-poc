import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowRight, ShieldCheck, Zap } from "lucide-react";

/**
 * Página de Inicio (Landing Page).
 * 
 * Punto de entrada de la aplicación. Presenta dos caminos claros al usuario:
 * 1. Dashboard: Para el rol de Administrador (Configuración).
 * 2. Playground: Para el rol de Usuario/Tester (Simulación).
 * 
 * Diseño visual: Estilo oscuro con efectos de luz ambiental (Glow effects).
 */
export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8 relative overflow-hidden bg-black selection:bg-blue-500/30">

      {/* --- Efectos de Fondo (Ambient Glow) --- */}
      {/* Círculos difuminados posicionados absolutamente para crear atmósfera sin afectar el layout */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-blue-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-[800px] h-[600px] bg-violet-600/10 rounded-full blur-[100px] pointer-events-none" />

      {/* --- Contenido Principal (Z-Index elevado para estar sobre el fondo) --- */}
      <div className="relative z-10 max-w-5xl w-full flex flex-col items-center text-center gap-8">

        {/* Badge de Estado del Sistema */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-blue-500/30 bg-blue-500/10 text-blue-400 text-xs font-medium mb-4">
          {/* Ping animation (punto pulsante) */}
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
          </span>
          V1.0 PROTOTYPE LIVE
        </div>

        {/* Hero Title */}
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-white mb-2">
          Advanced <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-violet-500">Rate Limiting</span> <br />
          Control System
        </h1>

        <p className="text-lg text-neutral-400 max-w-2xl mx-auto mb-8">
          Experience real-time traffic shaping and dynamic capacity management.
          A high-performance simulation of modern API protection.
        </p>

        {/* --- Grid de Navegación --- */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-3xl">

          {/* Opción 1: Admin Dashboard */}
          <Link href="/dashboard" className="group">
            <Card className="h-full border-neutral-800 hover:border-blue-500/50 transition-all duration-300 hover:shadow-[0_0_30px_rgba(59,130,246,0.15)] bg-neutral-900/40 hover:bg-neutral-900/60">
              <CardHeader>
                <CardTitle className="flex items-center gap-3 text-white group-hover:text-blue-400 transition-colors">
                  <ShieldCheck className="w-6 h-6" />
                  Admin Dashboard
                </CardTitle>
                <CardDescription>
                  Configure limits, monitor throughput, and manage system capacity in real-time.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex justify-end">
                <Button variant="ghost" className="group-hover:translate-x-1 transition-transform">
                  Enter Console <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </CardContent>
            </Card>
          </Link>

          {/* Opción 2: User Playground */}
          <Link href="/playground" className="group">
            <Card className="h-full border-neutral-800 hover:border-emerald-500/50 transition-all duration-300 hover:shadow-[0_0_30px_rgba(16,185,129,0.15)] bg-neutral-900/40 hover:bg-neutral-900/60">
              <CardHeader>
                <CardTitle className="flex items-center gap-3 text-white group-hover:text-emerald-400 transition-colors">
                  <Zap className="w-6 h-6" />
                  User Playground
                </CardTitle>
                <CardDescription>
                  Simulate high-concurrency traffic and test the resilience of the rate limiter.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex justify-end">
                <Button variant="ghost" className="group-hover:translate-x-1 transition-transform">
                  Start Simulation <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </CardContent>
            </Card>
          </Link>
        </div>
      </div>

      <footer className="absolute bottom-8 text-neutral-600 text-sm">
        CONFIDENTIAL // INTERNAL USE ONLY
      </footer>
    </main>
  );
}
