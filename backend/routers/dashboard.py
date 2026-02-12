"""Orbit — Dashboard Router"""
from fastapi import APIRouter

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


@router.get("/stats")
async def get_dashboard_stats():
    return {
        "health_score": 82,
        "today_bookings": 4,
        "pending_forms": 2,
        "unread_messages": 2,
        "inventory_alerts": 3,
        "response_time": "24 min",
        "no_show_rate": 8,
        "revenue_today": 700,
        "bookings_this_week": [6, 8, 5, 4, 7, 3, 4],
    }


@router.get("/timeline")
async def get_timeline():
    return {"events": []}
