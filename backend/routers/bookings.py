"""Orbit — Bookings Router"""
from fastapi import APIRouter

router = APIRouter(prefix="/api/bookings", tags=["bookings"])


@router.get("/")
async def list_bookings():
    return {"bookings": []}


@router.post("/")
async def create_booking():
    return {"status": "created"}
