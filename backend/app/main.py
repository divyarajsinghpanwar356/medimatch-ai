from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os
from pathlib import Path

from .database import engine, Base
from .models import User, PatientProfile, DoctorProfile, Case, Appointment, Consent  # noqa: import all models
from .routers import (
    auth_router, patients_router, cases_router, doctors_router,
    appointments_router, doctor_portal_router, matching_router,
)

# Create DB tables
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="MediMatch-AI API",
    description="AI-Assisted Digital Patient Case-Taking & Doctor Matching Platform",
    version="1.0.0",
)

# CORS — allow frontend dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", "http://localhost:4173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers
app.include_router(auth_router)
app.include_router(patients_router)
app.include_router(cases_router)
app.include_router(doctors_router)
app.include_router(appointments_router)
app.include_router(doctor_portal_router)
app.include_router(matching_router)


@app.get("/")
def root():
    return {
        "message": "MediMatch-AI API is running",
        "docs": "/docs",
        "version": "1.0.0",
    }


@app.get("/health")
def health():
    return {"status": "ok"}
