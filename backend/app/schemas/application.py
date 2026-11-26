from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


# Candidate submits an application.
class ApplicationCreate(BaseModel):
    job_id: int = Field(gt=0)
    cover_letter: str | None = Field(
        default=None,
        max_length=5000
    )


# Recruiter updates an application's status.
class ApplicationStatusUpdate(BaseModel):
    status: Literal[
        "reviewing",
        "shortlisted",
        "rejected",
        "interview",
        "hired"
    ]


# Basic application response.
class ApplicationResponse(BaseModel):
    id: int
    candidate_id: int
    job_id: int
    cover_letter: str | None
    status: str
    match_score: float | None
    recruiter_notes: str | None
    applied_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


# Job details included in candidate application history.
class ApplicationJobInfo(BaseModel):
    id: int
    title: str
    location: str | None
    employment_type: str
    company_id: int

    model_config = ConfigDict(from_attributes=True)


# Candidate's application history.
class MyApplicationResponse(ApplicationResponse):
    job: ApplicationJobInfo


# Recruiter views an application with candidate details.
class ApplicationCandidateInfo(BaseModel):
    id: int
    headline: str | None
    location: str | None
    experience_years: int | None
    education: str | None
    skills: str | None
    resume_url: str | None
    summary: str | None

    model_config = ConfigDict(from_attributes=True)


class RecruiterApplicationResponse(ApplicationResponse):
    candidate: ApplicationCandidateInfo
    job: ApplicationJobInfo
