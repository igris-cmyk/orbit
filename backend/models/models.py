"""
Orbit — SQLAlchemy Models
PostgreSQL Schema
"""

from sqlalchemy import Column, String, Integer, Float, Boolean, DateTime, ForeignKey, Text, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid

from database import Base


def gen_id():
    return str(uuid.uuid4())[:8]


class Workspace(Base):
    __tablename__ = "workspaces"
    id = Column(String, primary_key=True, default=gen_id)
    name = Column(String(255), nullable=False)
    industry = Column(String(100))
    created_at = Column(DateTime, default=datetime.utcnow)


class User(Base):
    __tablename__ = "users"
    id = Column(String, primary_key=True, default=gen_id)
    workspace_id = Column(String, ForeignKey("workspaces.id"))
    name = Column(String(255), nullable=False)
    email = Column(String(255), unique=True, nullable=False)
    role = Column(String(50), default="owner")
    avatar_url = Column(String(500))
    created_at = Column(DateTime, default=datetime.utcnow)


class Contact(Base):
    __tablename__ = "contacts"
    id = Column(String, primary_key=True, default=gen_id)
    workspace_id = Column(String, ForeignKey("workspaces.id"))
    name = Column(String(255), nullable=False)
    email = Column(String(255))
    phone = Column(String(50))
    source = Column(String(50))  # website, referral, walk-in, social
    created_at = Column(DateTime, default=datetime.utcnow)


class Service(Base):
    __tablename__ = "services"
    id = Column(String, primary_key=True, default=gen_id)
    workspace_id = Column(String, ForeignKey("workspaces.id"))
    name = Column(String(255), nullable=False)
    duration_min = Column(Integer, nullable=False)
    price = Column(Float, nullable=False)


class Booking(Base):
    __tablename__ = "bookings"
    id = Column(String, primary_key=True, default=gen_id)
    workspace_id = Column(String, ForeignKey("workspaces.id"))
    contact_id = Column(String, ForeignKey("contacts.id"))
    service_id = Column(String, ForeignKey("services.id"))
    staff_id = Column(String, ForeignKey("users.id"), nullable=True)
    scheduled_at = Column(DateTime, nullable=False)
    status = Column(String(20), default="pending")  # confirmed, pending, completed, no-show, cancelled
    created_at = Column(DateTime, default=datetime.utcnow)


class Conversation(Base):
    __tablename__ = "conversations"
    id = Column(String, primary_key=True, default=gen_id)
    workspace_id = Column(String, ForeignKey("workspaces.id"))
    contact_id = Column(String, ForeignKey("contacts.id"))
    channel = Column(String(10))  # email, sms
    last_message_at = Column(DateTime)


class Message(Base):
    __tablename__ = "messages"
    id = Column(String, primary_key=True, default=gen_id)
    conversation_id = Column(String, ForeignKey("conversations.id"))
    direction = Column(String(10))  # inbound, outbound
    content = Column(Text, nullable=False)
    channel = Column(String(10))
    is_automated = Column(Boolean, default=False)
    sent_at = Column(DateTime, default=datetime.utcnow)


class FormTemplate(Base):
    __tablename__ = "form_templates"
    id = Column(String, primary_key=True, default=gen_id)
    workspace_id = Column(String, ForeignKey("workspaces.id"))
    name = Column(String(255), nullable=False)
    fields_json = Column(JSON)


class FormSubmission(Base):
    __tablename__ = "form_submissions"
    id = Column(String, primary_key=True, default=gen_id)
    template_id = Column(String, ForeignKey("form_templates.id"))
    contact_id = Column(String, ForeignKey("contacts.id"))
    data_json = Column(JSON)
    status = Column(String(20), default="pending")
    submitted_at = Column(DateTime, nullable=True)
    due_at = Column(DateTime)


class InventoryItem(Base):
    __tablename__ = "inventory_items"
    id = Column(String, primary_key=True, default=gen_id)
    workspace_id = Column(String, ForeignKey("workspaces.id"))
    name = Column(String(255), nullable=False)
    current_stock = Column(Integer, nullable=False)
    min_threshold = Column(Integer, nullable=False)
    unit = Column(String(50))
    daily_usage_rate = Column(Float, default=0)


class InventoryLog(Base):
    __tablename__ = "inventory_logs"
    id = Column(String, primary_key=True, default=gen_id)
    item_id = Column(String, ForeignKey("inventory_items.id"))
    change = Column(Integer, nullable=False)
    reason = Column(String(255))
    booking_id = Column(String, ForeignKey("bookings.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class Alert(Base):
    __tablename__ = "alerts"
    id = Column(String, primary_key=True, default=gen_id)
    workspace_id = Column(String, ForeignKey("workspaces.id"))
    type = Column(String(50))  # inventory, booking, form, communication, system
    severity = Column(String(20))  # critical, warning, info
    title = Column(String(500), nullable=False)
    description = Column(Text)
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)


class ActivityEvent(Base):
    __tablename__ = "activity_events"
    id = Column(String, primary_key=True, default=gen_id)
    workspace_id = Column(String, ForeignKey("workspaces.id"))
    event_type = Column(String(50), nullable=False)
    description = Column(Text, nullable=False)
    entity_type = Column(String(50))
    entity_id = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)


class StaffMember(Base):
    __tablename__ = "staff_members"
    id = Column(String, primary_key=True, default=gen_id)
    workspace_id = Column(String, ForeignKey("workspaces.id"))
    user_id = Column(String, ForeignKey("users.id"))
    role = Column(String(100))
    availability_json = Column(JSON)
