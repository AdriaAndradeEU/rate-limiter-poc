from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    REDIS_URL: str = "redis://localhost:6379"
    DATABASE_URL: str = "postgresql://admin:admin@localhost:5432/limiter_poc"

    class Config:
        env_file = ".env"

settings = Settings()
