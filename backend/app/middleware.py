import time
from fastapi import Request, HTTPException
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import JSONResponse
import redis.asyncio as redis

# Configuración de Redis (ajusta el host si usas docker-compose a "redis" o "localhost" si es local)
REDIS_URL = "redis://redis:6379"  # Si corres backend en docker, usa el nombre del servicio redis
# REDIS_URL = "redis://localhost:6379" # Si corres backend con python main.py

class RateLimitMiddleware(BaseHTTPMiddleware):
    def __init__(self, app):
        super().__init__(app)
        self.redis = redis.from_url(REDIS_URL, encoding="utf-8", decode_responses=True)

    async def dispatch(self, request: Request, call_next):
        # Ignorar endpoints de admin y stream para no autobloquearse
        if request.url.path.startswith("/admin") or request.url.path.startswith("/stream"):
            return await call_next(request)

        # Usar IP del cliente como identificador
        # En Docker local, a veces es la IP interna. Para la demo forzamos 127.0.0.1
        # para que coincida con lo que el frontend configura.
        client_ip = "127.0.0.1" 
        
        # Claves de Redis
        limit_key = f"config:limit:{client_ip}"
        refill_key = f"config:refill:{client_ip}"
        counter_key = f"rate:{client_ip}"

        try:
            # 1. Obtener Límite (Default 10)
            limit_val = await self.redis.get(limit_key)
            limit = int(limit_val) if limit_val else 10

            window_key = f"config:window:{client_ip}" # <--- Necesitamos esto
            window_val = await self.redis.get(window_key)
            window_seconds = int(window_val) if window_val else 60

            # 2. Obtener Configuración de Refill (Default True)
            refill_val = await self.redis.get(refill_key)
            # Manejo seguro de booleano desde string
            should_refill = str(refill_val).lower() == 'true' if refill_val is not None else True

            # 3. Incrementar contador
            # Usamos una transacción simple o lógica atómica
            current = await self.redis.incr(counter_key)

            # 4. Establecer expiración solo en el primer request y si hay refill
            if current == 1 and should_refill:
                await self.redis.expire(counter_key, window_seconds) # Ventana fija de 60s

            # 5. Comprobar límite
            if current > limit:
                return JSONResponse(
                    status_code=429,
                    content={"detail": "Rate limit exceeded", "limit": limit}
                )

        except Exception as e:
            print(f"REDIS ERROR: {e}")
            # En caso de error de Redis, permitimos pasar para no tirar el servicio (Fail Open)
            # O devolvemos 500 si prefieres depurar
            return JSONResponse(status_code=500, content={"detail": f"Internal Server Error: {str(e)}"})

        response = await call_next(request)
        return response
