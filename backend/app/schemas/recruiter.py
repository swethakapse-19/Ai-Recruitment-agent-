
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


# Common recruiter information
class RecruiterBase(BaseModel):
    designation: str | None = Field(
        default=None,
        max_length=150
    )

    department: str | None = Field(
        default=None,
        max_length=100
    )


# Schema for creating a recruiter profile
class RecruiterCreate(RecruiterBase):
    company_id: int = Field(gt=0)


# Schema for updating recruiter information
class RecruiterUpdate(BaseModel):
    designation: str | None = Field(
        default=None,
        max_length=150
    )

    department: str | None = Field(
        default=None,
        max_length=100
    )

    company_id: int | None = Field(
        default=None,
        gt=0
    )


# Schema for returning recruiter information
class RecruiterResponse(RecruiterBase):
    id: int
    user_id: int
    company_id: int
    is_active: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
