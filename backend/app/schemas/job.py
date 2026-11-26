
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field



# Common job information
class JobBase(BaseModel):
    title: str = Field(
        min_length=2,
        max_length=200
    )

    description: str = Field(
        min_length=20
    )

    requirements: str | None = None
    responsibilities: str | None = None

    location: str | None = Field(
        default=None,
        max_length=200
    )

    employment_type: Literal[
        "full_time",
        "part_time",
        "contract",
        "internship",
        "remote"
    ]

    experience_min: int | None = Field(default=None, ge=0)
    experience_max: int | None = Field(default=None, ge=0)

    salary_min: float | None = Field(default=None, ge=0)
    salary_max: float | None = Field(default=None, ge=0)

    skills_required: str | None = None


# Schema for creating a job
class JobCreate(JobBase):
    pass


# Schema for updating a job
class JobUpdate(BaseModel):
    title: str | None = Field(
        default=None,
        min_length=2,
        max_length=200
    )

    description: str | None = Field(
        default=None,
        min_length=20
    )

    requirements: str | None = None
    responsibilities: str | None = None

    location: str | None = Field(
        default=None,
        max_length=200
    )

    employment_type: Literal[
        "full_time",
        "part_time",
        "contract",
        "internship",
        "remote"
    ] | None = None

    experience_min: int | None = Field(default=None, ge=0)
    experience_max: int | None = Field(default=None, ge=0)

    salary_min: float | None = Field(default=None, ge=0)
    salary_max: float | None = Field(default=None, ge=0)

    skills_required: str | None = None

    status: Literal[
        "draft",
        "published",
        "closed"
    ] | None = None


# Schema for returning job information
class JobResponse(JobBase):
    id: int
    status: str
    company_id: int
    created_by_user_id: int
    is_active: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
