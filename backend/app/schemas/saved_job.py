
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


# Schema for saving a job
class SavedJobCreate(BaseModel):
    job_id: int = Field(gt=0)


# Schema for returning saved job information
class SavedJobResponse(BaseModel):
    id: int
    candidate_id: int
    job_id: int
    saved_at: datetime

    model_config = ConfigDict(from_attributes=True)
