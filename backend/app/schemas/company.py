
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, HttpUrl


# Common company fields
class CompanyBase(BaseModel):
    name: str = Field(
        min_length=2,
        max_length=200
    )

    website: HttpUrl | None = None

    industry: str | None = Field(
        default=None,
        max_length=100
    )

    description: str | None = None

    location: str | None = Field(
        default=None,
        max_length=200
    )


# Schema for creating a company
class CompanyCreate(CompanyBase):
    pass


# Schema for updating company information
class CompanyUpdate(BaseModel):
    name: str | None = Field(
        default=None,
        min_length=2,
        max_length=200
    )

    website: HttpUrl | None = None

    industry: str | None = Field(
        default=None,
        max_length=100
    )

    description: str | None = None

    location: str | None = Field(
        default=None,
        max_length=200
    )


# Schema for returning company information
class CompanyResponse(CompanyBase):
    id: int
    created_by_user_id: int
    is_active: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
