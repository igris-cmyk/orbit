"""Orbit — Inventory Router"""
from fastapi import APIRouter

router = APIRouter(prefix="/api/inventory", tags=["inventory"])


@router.get("/")
async def list_inventory():
    return {"items": []}
