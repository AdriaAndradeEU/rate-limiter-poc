from fastapi import FastAPI, Depends
from pydantic import BaseModel
import redis.asyncio as redis
from app.middleware import RateLimitMiddleware
from app.deps import get_redis

app = FastAPI(title="Dynamic Rate Limiter PoC")

# Añadimos nuestro middleware
app.add_middleware(RateLimitMiddleware)

# Modelo para el body del request
class LimitUpdate(BaseModel):
    user_ip: str
    new_limit: int

@app.get("/")
async def root():
    return {"message": "Bienvenido a la API. Intenta hacer spam a /api/data"}

@app.get("/api/data")
async def protected_data():
    return {"data": "Esta es información protegida. Si la ves, es que no estás bloqueado."}

# --- ENDPOINT DE ADMIN (MAGIA ON-THE-FLY) ---
@app.post("/admin/set-limit")
async def set_limit(update: LimitUpdate, r: redis.Redis = Depends(get_redis)):
    """
    Cambia el límite de un usuario INSTANTÁNEAMENTE escribiendo en Redis.
    """
    await r.set(f"config:limit:{update.user_ip}", update.new_limit)
    return {
        "status": "success", 
        "message": f"Límite para {update.user_ip} actualizado a {update.new_limit} req/min"
    }
