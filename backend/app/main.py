from fastapi import FastAPI, Depends, Request
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import redis.asyncio as redis
import asyncio
import json

from app.middleware import RateLimitMiddleware
from app.deps import get_redis

# Inicialización de la aplicación FastAPI
# 'title' aparecerá en la documentación automática /docs
app = FastAPI(title="Dynamic Rate Limiter PoC")

# --- Configuración de CORS ---
# Permitimos que el Frontend (Next.js) corriendo en localhost:3000
# pueda hacer peticiones a este Backend sin ser bloqueado por el navegador.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- Rate Limit Middleware ---
# Inyectamos nuestro middleware personalizado que interceptará
# cada petición para verificar si el usuario tiene tokens disponibles.
app.add_middleware(RateLimitMiddleware)


class LimitUpdate(BaseModel):
    """
    Modelo de datos (DTO) para la actualización de configuración.
    
    Attributes:
        user_ip (str): IP del usuario objetivo (Default: 127.0.0.1 para demo local).
        new_limit (int): Nuevo límite máximo de peticiones (capacidad del bucket).
        window_seconds (int): Duración de la ventana de tiempo en segundos.
        refill_enabled (bool): Si True, los tokens se recargan automáticamente.
    """
    user_ip: str = "127.0.0.1"
    new_limit: int
    window_seconds: int = 60
    refill_enabled: bool = True


@app.get("/")
async def root():
    """Endpoint de salud (Health Check) básico."""
    return {"message": "API funcionando"}


@app.get("/api/data")
async def protected_data():
    """
    Recurso protegido por el Rate Limiter.
    
    Este es el endpoint que el usuario intentará consumir.
    Si el middleware permite pasar la petición, retornará 200 OK.
    Si no, el middleware retornará 429 Too Many Requests antes de llegar aquí.
    """
    return {"data": "Acceso permitido"}


# --- SSE: STREAMING DE ESTADO ---
@app.get("/stream-status")
async def stream_status(request: Request, r: redis.Redis = Depends(get_redis)):
    """
    Canal de Server-Sent Events (SSE) para monitoreo en tiempo real.
    
    Mantiene una conexión abierta con el cliente y envía actualizaciones
    periódicas sobre el estado del Token Bucket (tokens restantes y capacidad total).
    
    Permite que el Dashboard y el Playground se sincronicen visualmente sin
    necesidad de recargar la página.
    """
    async def event_generator():
        # Usamos IP fija para la demo local para asegurar que Dashboard y Playground
        # vean los datos del mismo usuario ficticio.
        target_ip = "127.0.0.1"
        limit_key = f"config:limit:{target_ip}"
        usage_key = f"rate:{target_ip}"
        
        while True:
            # Detectar desconexión del cliente para detener el bucle
            if await request.is_disconnected():
                break

            # 1. Leer estado actual de Redis (Operación atómica de lectura)
            limit_val = await r.get(limit_key)
            current_usage = await r.get(usage_key)
            
            # 2. Calcular valores (Token Bucket)
            # Si no hay valor en Redis, asumimos defaults (10 requests, 0 uso)
            max_limit = int(limit_val) if limit_val else 10
            used = int(current_usage) if current_usage else 0
            
            # Tokens restantes = Capacidad Total - Peticiones Realizadas
            tokens_left = max(0, max_limit - used)

            # 3. Enviar evento JSON al Frontend
            # Enviamos tanto 'tokens' como 'max' para que el UI se auto-ajuste
            data = json.dumps({
                "tokens": tokens_left,
                "max": max_limit
            })
            yield f"data: {data}\n\n"
            
            # Frecuencia de actualización (Polling a Redis)
            await asyncio.sleep(0.5) 

    return StreamingResponse(event_generator(), media_type="text/event-stream")


@app.post("/admin/set-limit")
async def set_limit(update: LimitUpdate, r: redis.Redis = Depends(get_redis)):
    """
    Endpoint administrativo para modificar límites en caliente (On-the-fly).
    
    Actualiza la configuración en Redis inmediatamente. Los cambios afectan
    a la siguiente petición del usuario sin necesidad de reinicios.
    """
    target_ip = "127.0.0.1"
    
    # Guardamos cada parámetro en su clave correspondiente de Redis
    await r.set(f"config:limit:{target_ip}", update.new_limit)
    await r.set(f"config:window:{target_ip}", update.window_seconds)
    # Redis guarda strings, convertimos bool a "true"/"false"
    await r.set(f"config:refill:{target_ip}", str(update.refill_enabled).lower())
    
    return {"status": "success"}


@app.post("/admin/reset-quota")
async def reset_quota(r: redis.Redis = Depends(get_redis)):
    """
    Reseteo manual de cuota (Botón de Emergencia).
    
    Elimina la clave de conteo de Redis, restaurando inmediatamente
    todos los tokens del usuario. Útil cuando el Auto-Refill está desactivado.
    """
    target_ip = "127.0.0.1"
    await r.delete(f"rate:{target_ip}")
    return {"message": "Reset done"}
