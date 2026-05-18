from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import Base, engine
import models
from routers import auth, lessons, progress, assistant
from routers.audio import router as audio_router
from routers.sheets import router as sheets_router

Base.metadata.create_all(bind=engine)

app = FastAPI(title="SaxoLearn API", version="3.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(lessons.router)
app.include_router(progress.router)
app.include_router(assistant.router)
app.include_router(audio_router)
app.include_router(sheets_router)


@app.get("/")
def root():
    return {"app": "SaxoLearn API", "version": "3.0.0", "status": "running"}


@app.get("/health")
def health():
    return {"status": "ok"}
