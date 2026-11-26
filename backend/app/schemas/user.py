
from datetime import datetime
from typing import Literal

from pydantic import (
    BaseModel,
    ConfigDict,
    EmailStr,
    Field,
    model_validator
)


# Common user fields
class UserBase(BaseModel):
    email: EmailStr

    full_name: str | None = Field(
        default=None,
        max_length=150
    )

    phone: str | None = Field(
        default=None,
        max_length=20
    )


# Schema for internal user creation
class UserCreate(UserBase):
    firebase_uid: str = Field(
        min_length=1,
        max_length=128
    )

    role: Literal["candidate", "recruiter", "admin"] = "candidate"


# Schema for public registration
class UserRegistration(BaseModel):
    role: Literal["candidate", "recruiter"] = "candidate"

    full_name: str | None = Field(
        default=None,
        max_length=150
    )

    company_name: str | None = Field(
        default=None,
        max_length=200
    )

    @model_validator(mode="after")
    def validate_company_name(self):
        if self.role == "recruiter":
            if not self.company_name or not self.company_name.strip():
                raise ValueError(
                    "Company name is required for recruiter registration"
                )

        return self


# Schema for updating user information
class UserUpdate(BaseModel):
    full_name: str | None = Field(
        default=None,
        max_length=150
    )

    phone: str | None = Field(
        default=None,
        max_length=20
    )


# Schema for returning user information
class UserResponse(UserBase):
    id: int
    firebase_uid: str
    role: str
    is_active: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
