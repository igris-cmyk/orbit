"""Orbit — Activity Router"""
from fastapi import APIRouter

router = APIRouter(prefix="/api/activity", tags=["activity"])


@router.get("/")
async def list_activity():
    return {"events": []}
