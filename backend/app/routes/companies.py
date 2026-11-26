
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import verify_firebase_token
from app.db.database import get_db

from app.models.user import User
from app.models.company import Company
from app.models.recruiter import Recruiter

from app.schemas.company import (
    CompanyResponse,
    CompanyUpdate
)


router = APIRouter(
    prefix="/recruiter/company",
    tags=["Recruiter Company"]
)


def get_recruiter_company(
    firebase_user: dict,
    db: Session
) -> Company:

    firebase_uid = firebase_user.get("uid")

    if not firebase_uid:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Firebase account must have a UID"
        )

    user = db.scalar(
        select(User).where(
            User.firebase_uid == firebase_uid
        )
    )

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User profile not found"
        )

    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account is inactive"
        )

    if user.role != "recruiter":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only recruiters can access company information"
        )

    recruiter = db.scalar(
        select(Recruiter).where(
            Recruiter.user_id == user.id,
            Recruiter.is_active.is_(True)
        )
    )

    if not recruiter:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Active recruiter profile not found"
        )

    company = db.scalar(
        select(Company).where(
            Company.id == recruiter.company_id,
            Company.is_active.is_(True)
        )
    )

    if not company:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Active company profile not found"
        )

    return company


@router.get(
    "",
    response_model=CompanyResponse
)
def get_my_company(
    firebase_user: dict = Depends(verify_firebase_token),
    db: Session = Depends(get_db)
):
    return get_recruiter_company(firebase_user, db)


@router.patch(
    "",
    response_model=CompanyResponse
)
def update_my_company(
    company_data: CompanyUpdate,
    firebase_user: dict = Depends(verify_firebase_token),
    db: Session = Depends(get_db)
):

    company = get_recruiter_company(firebase_user, db)

    update_data = company_data.model_dump(
        exclude_unset=True
    )

    for field, value in update_data.items():

        if field == "website" and value is not None:
            value = str(value)

        setattr(company, field, value)

    try:
        db.commit()
        db.refresh(company)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to update company profile"
        )

    return company
