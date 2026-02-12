"""Orbit — Inbox Router"""
from fastapi import APIRouter

router = APIRouter(prefix="/api/inbox", tags=["inbox"])


@router.get("/conversations")
async def list_conversations():
    return {"conversations": []}


@router.get("/conversations/{conversation_id}")
async def get_conversation(conversation_id: str):
    return {"conversation": None}
