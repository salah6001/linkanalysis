from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # Postgres — case metadata, audit log
    postgres_url: str = "postgresql://mlap:mlap@postgres:5432/mlap"

    # Neo4j — entities and relationships (the graph)
    neo4j_uri: str = "bolt://neo4j:7687"
    neo4j_user: str = "neo4j"
    neo4j_password: str = "mlap_password"

    # Redis — reserved for future job queues (collectors, AI assistant)
    redis_url: str = "redis://redis:6379/0"

    cors_origins: list[str] = ["http://localhost:3000"]

    class Config:
        env_file = ".env"


settings = Settings()
