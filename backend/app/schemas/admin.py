
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


# Common admin information
class AdminBase(BaseModel):
    admin_level: Literal["standard", "super"] = "standard"

    permissions: str | None = Field(
        default=None,
        max_length=500
    )


# Schema for creating an admin profile
class AdminCreate(AdminBase):
    user_id: int = Field(gt=0)


# Schema for updating admin information
class AdminUpdate(BaseModel):
    admin_level: Literal["standard", "super"] | None = None

    permissions: str | None = Field(
        default=None,
        max_length=500
    )

    is_active: bool | None = None


# Schema for returning admin information
class AdminResponse(AdminBase):
    id: int
    user_id: int
    is_active: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)
