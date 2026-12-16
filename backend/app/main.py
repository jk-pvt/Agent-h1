from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import Base, engine
from app.routers import (
    assumptions,
    auth,
    decisions,
    documents,
    evidence,
    experiments,
    health,
    investors,
    market,
    operations,
    reports,
    scenarios,
    startups,
    time_saved,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(
    title=settings.app_name,
    description="AI-Powered Founder Intelligence & Decision Support System — AI THINKS. EVIDENCE CHALLENGES. HUMANS DECIDE.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router)
app.include_router(auth.router)
app.include_router(startups.router)
app.include_router(documents.router)
app.include_router(assumptions.router)
app.include_router(market.router)
app.include_router(scenarios.router)
app.include_router(experiments.router)
app.include_router(operations.router)
app.include_router(investors.router)
app.include_router(evidence.router)
app.include_router(decisions.router)
app.include_router(time_saved.router)
app.include_router(reports.router)
