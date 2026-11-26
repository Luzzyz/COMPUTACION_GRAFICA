from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from routers import auth, usuarios

app = FastAPI(title="API Lucio Rivera")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:4200"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(usuarios.router)
