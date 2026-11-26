
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.security import verify_firebase_token
from app.db.database import get_db

from app.models.user import User
from app.models.candidate import Candidate
from app.models.company import Company
from app.models.recruiter import Recruiter

from app.schemas.user import (
    UserRegistration,
    UserResponse,
    UserUpdate
)


router = APIRouter(
    prefix="/users",
    tags=["Users"]
)


# Find the logged-in user's active database record.
def get_existing_user(
    firebase_user: dict,
    db: Session
) -> User:

    firebase_uid = firebase_user.get("uid")

    if not firebase_uid:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Firebase account must have a UID"
        )

    db_user = db.scalar(
        select(User).where(
            User.firebase_uid == firebase_uid
        )
    )

    if not db_user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User profile not found. Complete registration first."
        )

    if not db_user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Your account is inactive. Please contact support."
        )

    return db_user


# Register a new candidate or recruiter.
@router.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED
)
def register_user(
    registration: UserRegistration,
    firebase_user: dict = Depends(verify_firebase_token),
    db: Session = Depends(get_db)
):

    firebase_uid = firebase_user.get("uid")
    email = firebase_user.get("email")

    if not firebase_uid or not email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Firebase account must have a UID and email"
        )

    try:
        # Check whether this Firebase account already exists.
        db_user = db.scalar(
            select(User).where(User.firebase_uid == firebase_uid)
        )

        if db_user:
            if not db_user.is_active:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Your account is inactive. Please contact support."
                )

            # Never change an existing user's role during registration.
            user_role = db_user.role

        else:
            # Check whether another account already uses this email.
            existing_email = db.scalar(
                select(User).where(User.email == email)
            )

            if existing_email:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="This email is already associated with another account"
                )

            user_role = registration.role

            db_user = User(
                firebase_uid=firebase_uid,
                email=email,
                full_name=(
                    registration.full_name
                    or firebase_user.get("name")
                ),
                role=user_role
            )

            db.add(db_user)
            db.flush()

        # Create the appropriate profile if it does not exist.
        if user_role == "candidate":

            candidate = db.scalar(
                select(Candidate).where(
                    Candidate.user_id == db_user.id
                )
            )

            if not candidate:
                db.add(
                    Candidate(user_id=db_user.id)
                )

        elif user_role == "recruiter":

            recruiter = db.scalar(
                select(Recruiter).where(
                    Recruiter.user_id == db_user.id
                )
            )

            if not recruiter:
                company_name = registration.company_name

                if not company_name or not company_name.strip():
                    raise HTTPException(
                        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                        detail="Company name is required for recruiter registration"
                    )

                company = Company(
                    name=company_name.strip(),
                    created_by_user_id=db_user.id
                )

                db.add(company)
                db.flush()

                db.add(
                    Recruiter(
                        user_id=db_user.id,
                        company_id=company.id
                    )
                )

        db.commit()
        db.refresh(db_user)

        return db_user

    except HTTPException:
        db.rollback()
        raise

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A conflicting user or profile record already exists"
        )

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to register user profile"
        )


# Get the logged-in user's profile.
@router.get(
    "/me",
    response_model=UserResponse
)
def read_my_profile(
    firebase_user: dict = Depends(verify_firebase_token),
    db: Session = Depends(get_db)
):
    return get_existing_user(firebase_user, db)


# Update the logged-in user's profile.
@router.patch(
    "/me",
    response_model=UserResponse
)
def update_my_profile(
    profile_data: UserUpdate,
    firebase_user: dict = Depends(verify_firebase_token),
    db: Session = Depends(get_db)
):
    db_user = get_existing_user(firebase_user, db)

    update_data = profile_data.model_dump(
        exclude_unset=True
    )

    for field, value in update_data.items():
        setattr(db_user, field, value)

    try:
        db.commit()
        db.refresh(db_user)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to update user profile"
        )

    return db_user
