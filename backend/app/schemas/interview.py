
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


# Common interview information
class InterviewBase(BaseModel):
    interview_round: str = Field(
        min_length=2,
        max_length=100
    )

    interview_type: Literal[
        "technical",
        "hr",
        "managerial",
        "coding",
        "system_design",
        "other"
    ]

    scheduled_at: datetime

    duration_minutes: int = Field(
        gt=0,
        le=480
    )

    meeting_link: str | None = Field(
        default=None,
        max_length=500
    )

    interviewer_name: str | None = Field(
        default=None,
        max_length=150
    )


# Schema for scheduling an interview
class InterviewCreate(InterviewBase):
    application_id: int = Field(gt=0)


# Schema for updating interview details
class InterviewUpdate(BaseModel):
    interview_round: str | None = Field(
        default=None,
        min_length=2,
        max_length=100
    )

    interview_type: Literal[
        "technical",
        "hr",
        "managerial",
        "coding",
        "system_design",
        "other"
    ] | None = None

    scheduled_at: datetime | None = None

    duration_minutes: int | None = Field(
        default=None,
        gt=0,
        le=480
    )

    meeting_link: str | None = Field(
        default=None,
        max_length=500
    )

    interviewer_name: str | None = Field(
        default=None,
        max_length=150
    )

    status: Literal[
        "scheduled",
        "completed",
        "cancelled",
        "rescheduled"
    ] | None = None

    feedback: str | None = None

    rating: float | None = Field(
        default=None,
        ge=0,
        le=5
    )


# Schema for returning interview information
class InterviewResponse(InterviewBase):
    id: int
    application_id: int
    status: str
    feedback: str | None
    rating: float | None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
