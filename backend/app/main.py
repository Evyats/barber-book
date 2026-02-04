import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .core_config import settings
from .db import Base, engine
from .routes import auth as auth_routes
from .routes import appointments as appointment_routes

logging.basicConfig(
    level=logging.INFO,
    format="[%(levelname)s] %(asctime)s | %(name)s | %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
)

app = FastAPI(title=settings.app_name)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in settings.cors_origins.split(",")],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)

app.include_router(auth_routes.router)
app.include_router(appointment_routes.router)


@app.get("/")
def health():
    return {"status": "ok"}
