import time
from fastapi import Request, HTTPException
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import JSONResponse
import redis.asyncio as redis

# URL de conexión a Redis (hardcodeada para el PoC, idealmente vendría de env vars)
REDIS_URL = "redis://redis:6379"

class RateLimitMiddleware(BaseHTTPMiddleware):
    """
    Middleware de FastAPI que implementa un Rate Limiter distribuido usando Redis.
    
    Patrón: Fixed Window Counter (Ventana Fija)
    Este patrón cuenta el número de peticiones en una ventana de tiempo (ej. 60s).
    Si el contador supera el límite, se bloquea la petición.
    La clave expira automáticamente gracias al TTL de Redis.
    """
    
    def __init__(self, app):
        super().__init__(app)
        # Inicializamos conexión directa a Redis para este middleware.
        # decode_responses=True nos ahorra tener que hacer .decode() manualmente.
        self.redis = redis.from_url(REDIS_URL, encoding="utf-8", decode_responses=True)

    async def dispatch(self, request: Request, call_next):
        """
        Intercepta cada petición HTTP entrante.
        """
        # --- 0. Lista Blanca (Whitelist) ---
        # No aplicamos rate limit a las rutas de administración ni al stream de SSE.
        # Esto evita que el propio dashboard se bloquee a sí mismo.
        if request.url.path.startswith("/admin") or request.url.path.startswith("/stream"):
            return await call_next(request)

        # --- 1. Identificación del Usuario ---
        # En producción usaríamos API Keys o JWT.
        # Para este PoC local, forzamos la IP '127.0.0.1' para facilitar las pruebas
        # entre contenedores Docker y el host.
        client_ip = "127.0.0.1" 
        
        # Claves (Keys) que usaremos en Redis
        limit_key = f"config:limit:{client_ip}"   # Límite configurado (ej. 10)
        window_key = f"config:window:{client_ip}" # Duración de ventana (ej. 60s)
        refill_key = f"config:refill:{client_ip}" # Auto-refill activado (true/false)
        counter_key = f"rate:{client_ip}"         # Contador actual de peticiones

        try:
            # --- 2. Lectura de Configuración (Dinámica) ---
            # Leemos de Redis en CADA petición para permitir cambios "On-the-fly".
            
            # Límite de Peticiones (Burst Capacity)
            limit_val = await self.redis.get(limit_key)
            limit = int(limit_val) if limit_val else 10

            # Ventana de Tiempo
            window_val = await self.redis.get(window_key)
            window_seconds = int(window_val) if window_val else 60

            # Auto-Refill (Recarga Automática)
            refill_val = await self.redis.get(refill_key)
            should_refill = str(refill_val).lower() == 'true' if refill_val is not None else True

            # --- 3. Lógica del Algoritmo (Atomic Increment) ---
            # INCR es una operación atómica: incrementa y devuelve el nuevo valor.
            # Si la clave no existe, la crea con valor 1.
            current = await self.redis.incr(counter_key)

            # --- 4. Gestión de Expiración (TTL) ---
            # Si es la PRIMERA petición (current == 1), iniciamos la cuenta atrás.
            # Redis borrará automáticamente la clave 'counter_key' pasados 'window_seconds'.
            if current == 1 and should_refill:
                await self.redis.expire(counter_key, window_seconds)

            # --- 5. Decisión de Bloqueo ---
            if current > limit:
                # 429 Too Many Requests
                return JSONResponse(
                    status_code=429,
                    content={
                        "detail": "Rate limit exceeded", 
                        "limit": limit,
                        "retry_after": window_seconds # Sugerencia estándar
                    }
                )

        except Exception as e:
            # Fail-Open Strategy: Si Redis falla, permitimos el tráfico para no tirar el servicio.
            # En entornos críticos, podrías querer Fail-Closed (bloquear todo).
            print(f"REDIS ERROR: {e}")
            return JSONResponse(status_code=500, content={"detail": f"Internal Server Error: {str(e)}"})

        # Si pasamos el filtro, continuamos con la petición normal
        response = await call_next(request)
        return response
