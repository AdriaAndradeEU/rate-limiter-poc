from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    """
    Configuración global de la aplicación.
    
    Hereda de `BaseSettings` de Pydantic para cargar automáticamente
    las variables desde un archivo .env o variables de entorno del sistema.
    
    Attributes:
        REDIS_URL (str): URL de conexión a la base de datos Redis.
                         Ejemplo: "redis://localhost:6379"
        DATABASE_URL (str): URL de conexión a la base de datos SQL (si se usara).
                            Formato: postgresql://user:pass@host:port/db
    """
    
    # Valores por defecto para desarrollo local
    REDIS_URL: str = "redis://localhost:6379"
    DATABASE_URL: str = "postgresql://admin:admin@localhost:5432/limiter_poc"

    class Config:
        """Configuración interna de Pydantic."""
        env_file = ".env"  # Busca un archivo .env en la raíz para sobreescribir valores

# Instancia global (Singleton) para importar en otros módulos
settings = Settings()
