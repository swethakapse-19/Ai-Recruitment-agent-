
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


# Common resume information
class ResumeBase(BaseModel):
    file_name: str = Field(
        min_length=1,
        max_length=255
    )

    file_url: str = Field(
        min_length=1,
        max_length=500
    )

    file_type: str | None = Field(
        default=None,
        max_length=50
    )


# Schema for uploading a resume
class ResumeCreate(ResumeBase):
    pass


# Schema for updating resume information
class ResumeUpdate(BaseModel):
    file_name: str | None = Field(
        default=None,
        min_length=1,
        max_length=255
    )

    file_type: str | None = Field(
        default=None,
        max_length=50
    )


# Schema for returning resume information
class ResumeResponse(ResumeBase):
    id: int
    candidate_id: int
    extracted_text: str | None
    parsed_skills: str | None
    parsed_experience: str | None
    parsed_education: str | None
    parsed_projects: str | None
    is_active: bool
    uploaded_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


# AI resume analysis education details
class ResumeEducationAnalysis(BaseModel):
    qualification: str
    institution: str
    year: str


# AI resume analysis experience details
class ResumeExperienceAnalysis(BaseModel):
    role: str
    company: str
    duration: str
    description: str


# AI resume analysis project details
class ResumeProjectAnalysis(BaseModel):
    name: str
    role: str
    duration: str
    description: str
    technologies: list[str]


# Response returned after AI resume analysis
class ResumeAnalysisResponse(BaseModel):
    message: str
    resume_id: int
    summary: str
    skills: list[str]
    education: list[ResumeEducationAnalysis]
    experience: list[ResumeExperienceAnalysis]
    projects: list[ResumeProjectAnalysis]
