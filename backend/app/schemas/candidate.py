
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


# Common candidate profile information
class CandidateBase(BaseModel):
    headline: str | None = Field(
        default=None,
        max_length=200
    )

    location: str | None = Field(
        default=None,
        max_length=200
    )

    experience_years: int | None = Field(
        default=None,
        ge=0
    )

    education: str | None = None

    skills: str | None = None

    summary: str | None = None


# Schema for creating a candidate profile
class CandidateCreate(CandidateBase):
    pass


# Schema for updating a candidate profile
class CandidateUpdate(BaseModel):
    headline: str | None = Field(
        default=None,
        max_length=200
    )

    location: str | None = Field(
        default=None,
        max_length=200
    )

    experience_years: int | None = Field(
        default=None,
        ge=0
    )

    education: str | None = None

    skills: str | None = None

    summary: str | None = None


# Schema for returning candidate information
class CandidateResponse(CandidateBase):
    id: int
    user_id: int
    resume_url: str | None
    is_active: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
