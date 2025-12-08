import redis.asyncio as redis
from typing import AsyncGenerator
from app.config import settings

# --- Redis Connection Pool ---
# Creamos el pool una sola vez al iniciar la aplicación.
# Esto es más eficiente que abrir/cerrar conexiones en cada petición.
# `decode_responses=True` asegura que recibamos 'str' en vez de 'bytes'.
pool = redis.ConnectionPool.from_url(settings.REDIS_URL, decode_responses=True)

async def get_redis() -> AsyncGenerator[redis.Redis, None]:
    """
    Dependency Injection para obtener una sesión de Redis.

    Esta función está diseñada para usarse con `Depends()` en los endpoints de FastAPI.
    Crea una conexión ligera usando el pool global y garantiza que se cierre
    correctamente después de usarse, incluso si ocurre un error.

    Yields:
        redis.Redis: Cliente asíncrono de Redis listo para usar.

    Example:
        @app.get("/")
        async def my_endpoint(r: redis.Redis = Depends(get_redis)):
            await r.set("key", "value")
    """
    client = redis.Redis(connection_pool=pool)
    try:
        yield client
    finally:
        # Se ejecuta siempre al terminar la petición, liberando la conexión al pool
        await client.close()
