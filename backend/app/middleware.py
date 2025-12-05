from fastapi import Request, HTTPException
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import JSONResponse
import redis.asyncio as redis
from app.deps import pool

class RateLimitMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        # 1. Identificar al usuario (Por IP simplificado para el PoC)
        # En producción usaríamos API Key o JWT
        user_id = request.client.host 
        
        # Excluir endpoints de admin y docs para no bloquearnos a nosotros mismos
        if request.url.path.startswith("/admin") or request.url.path.startswith("/docs"):
             return await call_next(request)

        # 2. Conectar a Redis manualmente (dentro del middleware)
        r = redis.Redis(connection_pool=pool)
        
        try:
            # 3. LEER CONFIGURACIÓN DINÁMICA (ON-THE-FLY)
            # Buscamos si hay un límite específico para esta IP. Si no, default 10.
            limit_key = f"config:limit:{user_id}"
            limit = await r.get(limit_key)
            
            if not limit:
                limit = 10  # Default limit
            else:
                limit = int(limit)

            # 4. ALGORITMO: Fixed Window (Ventana Fija)
            # Clave del contador: rate:IP
            key = f"rate:{user_id}"
            
            # Incrementamos contador
            current_requests = await r.incr(key)
            
            # Si es la primera petición, ponemos el TTL de 60 segundos
            if current_requests == 1:
                await r.expire(key, 60)
            
            # 5. DECISIÓN
            if current_requests > limit:
                return JSONResponse(
                    status_code=429,
                    content={
                        "error": "Too Many Requests", 
                        "limit": limit,
                        "message": "Has superado tu límite dinámico. Pídele al admin que te lo suba."
                    }
                )
                
        finally:
            await r.close()

        # Si pasa, continuamos
        response = await call_next(request)
        return response
