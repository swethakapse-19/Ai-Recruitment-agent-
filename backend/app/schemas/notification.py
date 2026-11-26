
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


# Common notification information
class NotificationBase(BaseModel):
    title: str = Field(
        min_length=1,
        max_length=200
    )

    message: str = Field(
        min_length=1
    )

    notification_type: Literal[
        "application",
        "interview",
        "job",
        "system",
        "general"
    ]


# Schema for creating a notification
class NotificationCreate(NotificationBase):
    related_application_id: int | None = Field(
        default=None,
        gt=0
    )


# Schema for updating notification information
class NotificationUpdate(BaseModel):
    is_read: bool


# Schema for returning notification information
class NotificationResponse(NotificationBase):
    id: int
    user_id: int
    is_read: bool
    related_application_id: int | None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
