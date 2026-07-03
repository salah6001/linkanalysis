from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.db.neo4j_client import close_driver
from app.db.postgres import Base, engine
from app.routers import cases, entities, evidence, relationships


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Create Postgres tables on startup (fine for MVP; swap for Alembic migrations later)
    Base.metadata.create_all(bind=engine)
    yield
    close_driver()


app = FastAPI(
    title="MTEC Link Analysis Platform API",
    description="OSINT investigation & link analysis backend (MVP)",
    version="0.1.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(cases.router)
app.include_router(entities.router)
app.include_router(relationships.router)
app.include_router(relationships.graph_router)
app.include_router(evidence.router)


@app.get("/api/health")
def health_check():
    return {"status": "ok"}
