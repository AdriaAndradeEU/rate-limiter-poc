from fastapi import FastAPI, Depends, Request
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import redis.asyncio as redis
import asyncio
import json

from app.middleware import RateLimitMiddleware
from app.deps import get_redis

app = FastAPI(title="Dynamic Rate Limiter PoC")

# Configuración de CORS para permitir conexión desde el Frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Tu Middleware de Rate Limit
app.add_middleware(RateLimitMiddleware)

# Modelo de datos
class LimitUpdate(BaseModel):
    user_ip: str = "127.0.0.1"
    new_limit: int
    window_seconds: int = 60
    refill_enabled: bool = True

@app.get("/")
async def root():
    return {"message": "API funcionando"}

@app.get("/api/data")
async def protected_data():
    return {"data": "Acceso permitido"}

# --- SSE: EL CANAL DE COMUNICACIÓN EN VIVO ---
@app.get("/stream-status")
async def stream_status(request: Request, r: redis.Redis = Depends(get_redis)):
    async def event_generator():
        # Usamos IP fija para la demo local para asegurar sincronización
        target_ip = "127.0.0.1"
        limit_key = f"config:limit:{target_ip}"
        usage_key = f"rate:{target_ip}"
        
        while True:
            if await request.is_disconnected():
                break

            # 1. Leer datos de Redis
            limit_val = await r.get(limit_key)
            current_usage = await r.get(usage_key)
            
            # 2. Calcular valores
            max_limit = int(limit_val) if limit_val else 10
            used = int(current_usage) if current_usage else 0
            tokens_left = max(0, max_limit - used)

            # 3. Enviar al Frontend
            data = json.dumps({
                "tokens": tokens_left,
                "max": max_limit  # <--- ASEGURATE DE QUE ESTO ESTÁ EN EL BACKEND
            })
            yield f"data: {data}\n\n"
            
            await asyncio.sleep(0.5) # Actualizar cada 0.5 segundos

    return StreamingResponse(event_generator(), media_type="text/event-stream")

@app.post("/admin/set-limit")
async def set_limit(update: LimitUpdate, r: redis.Redis = Depends(get_redis)):
    target_ip = "127.0.0.1"
    await r.set(f"config:limit:{target_ip}", update.new_limit)
    await r.set(f"config:window:{target_ip}", update.window_seconds) # <--- GUARDAR WINDOW
    await r.set(f"config:refill:{target_ip}", str(update.refill_enabled).lower())
    return {"status": "success"}
@app.post("/admin/reset-quota")
async def reset_quota(r: redis.Redis = Depends(get_redis)):
    target_ip = "127.0.0.1"
    await r.delete(f"rate:{target_ip}")
    return {"message": "Reset done"}
