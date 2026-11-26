
from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field
from sqlalchemy import select, or_
from sqlalchemy.orm import Session

from app.core.security import verify_firebase_token
from app.db.database import get_db

from app.models.user import User
from app.models.job import Job
from app.models.recruiter import Recruiter
from app.models.company import Company

from app.services.job_description_service import generate_job_description

from app.schemas.job import JobCreate, JobUpdate, JobResponse


router = APIRouter(
    prefix="/jobs",
    tags=["Jobs"]
)


# Request model for AI job description generation.
class JobDescriptionGenerateRequest(BaseModel):
    title: str = Field(min_length=2, max_length=200)
    employment_type: str = Field(
        default="full_time",
        max_length=30
    )
    location: str | None = Field(
        default=None,
        max_length=200
    )
    experience_min: int | None = Field(
        default=None,
        ge=0,
        le=60
    )
    experience_max: int | None = Field(
        default=None,
        ge=0,
        le=60
    )
    skills_required: str | None = Field(
        default=None,
        max_length=2000
    )
    additional_context: str | None = Field(
        default=None,
        max_length=3000
    )


# Identify the logged-in user.
def get_existing_user(firebase_user: dict, db: Session) -> User:
    firebase_uid = firebase_user.get("uid")

    if not firebase_uid:
        raise HTTPException(
            status_code=400,
            detail="Firebase account must have a UID"
        )

    user = db.scalar(
        select(User).where(User.firebase_uid == firebase_uid)
    )

    if not user or not user.is_active:
        raise HTTPException(
            status_code=404,
            detail="Active user profile not found"
        )

    return user


# Verify that the logged-in user is an active recruiter.
def get_active_recruiter(
    firebase_user: dict,
    db: Session
):
    user = get_existing_user(firebase_user, db)

    if user.role != "recruiter":
        raise HTTPException(
            status_code=403,
            detail="Only recruiters can manage jobs"
        )

    recruiter = db.scalar(
        select(Recruiter).where(
            Recruiter.user_id == user.id,
            Recruiter.is_active.is_(True)
        )
    )

    if not recruiter:
        raise HTTPException(
            status_code=403,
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
            status_code=403,
            detail="Active company profile not found"
        )

    return user, recruiter


# AI generates a structured job description for a recruiter.
@router.post("/generate-description")
def generate_job_description_endpoint(
    request: JobDescriptionGenerateRequest,
    firebase_user: dict = Depends(verify_firebase_token),
    db: Session = Depends(get_db)
):
    # Only active recruiters can use this feature.
    get_active_recruiter(firebase_user, db)

    if (
        request.experience_min is not None
        and request.experience_max is not None
        and request.experience_min > request.experience_max
    ):
        raise HTTPException(
            status_code=422,
            detail="Minimum experience cannot exceed maximum experience"
        )

    try:
        generated_content = generate_job_description(
            request.model_dump()
        )

        return {
            "message": "Job description generated successfully",
            **generated_content
        }

    except ValueError as exc:
        raise HTTPException(
            status_code=502,
            detail="AI returned an invalid job description. Please try again."
        ) from exc

    except RuntimeError as exc:
        raise HTTPException(
            status_code=503,
            detail=str(exc)
        ) from exc


# Recruiter creates a job.
@router.post(
    "/",
    response_model=JobResponse,
    status_code=status.HTTP_201_CREATED
)
def create_job(
    job_data: JobCreate,
    firebase_user: dict = Depends(verify_firebase_token),
    db: Session = Depends(get_db)
):
    user, recruiter = get_active_recruiter(firebase_user, db)

    if job_data.experience_min is not None and job_data.experience_max is not None:
        if job_data.experience_min > job_data.experience_max:
            raise HTTPException(
                status_code=422,
                detail="Minimum experience cannot exceed maximum experience"
            )

    if job_data.salary_min is not None and job_data.salary_max is not None:
        if job_data.salary_min > job_data.salary_max:
            raise HTTPException(
                status_code=422,
                detail="Minimum salary cannot exceed maximum salary"
            )

    job_fields = job_data.model_dump()

    job = Job(
        **job_fields,
        company_id=recruiter.company_id,
        created_by_user_id=user.id,
        status="draft"
    )

    try:
        db.add(job)
        db.commit()
        db.refresh(job)
        return job

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to create job"
        )


# Recruiter views jobs belonging to their company.
# Keep this route before /{job_id}.
@router.get(
    "/recruiter/my-jobs",
    response_model=list[JobResponse]
)
def get_my_jobs(
    firebase_user: dict = Depends(verify_firebase_token),
    db: Session = Depends(get_db)
):
    _, recruiter = get_active_recruiter(firebase_user, db)

    statement = (
        select(Job)
        .where(Job.company_id == recruiter.company_id)
        .order_by(Job.created_at.desc())
    )

    return list(db.scalars(statement).all())


# List published jobs for candidates and visitors.
@router.get(
    "/",
    response_model=list[JobResponse]
)
def list_jobs(
    search: str | None = Query(default=None, max_length=100),
    location: str | None = Query(default=None, max_length=200),
    employment_type: str | None = Query(default=None),
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    db: Session = Depends(get_db)
):
    statement = select(Job).where(
        Job.status == "published",
        Job.is_active.is_(True)
    )

    if search and search.strip():
        term = f"%{search.strip()}%"
        statement = statement.where(
            or_(
                Job.title.ilike(term),
                Job.description.ilike(term),
                Job.skills_required.ilike(term)
            )
        )

    if location and location.strip():
        statement = statement.where(
            Job.location.ilike(f"%{location.strip()}%")
        )

    if employment_type:
        statement = statement.where(
            Job.employment_type == employment_type
        )

    statement = (
        statement
        .order_by(Job.created_at.desc())
        .offset(skip)
        .limit(limit)
    )

    return list(db.scalars(statement).all())


# Get a single published job.
@router.get(
    "/{job_id}",
    response_model=JobResponse
)
def get_job(
    job_id: int,
    db: Session = Depends(get_db)
):
    job = db.scalar(
        select(Job).where(
            Job.id == job_id,
            Job.status == "published",
            Job.is_active.is_(True)
        )
    )

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job not found"
        )

    return job


# Recruiter updates a job belonging to their company.
@router.patch(
    "/{job_id}",
    response_model=JobResponse
)
def update_job(
    job_id: int,
    job_data: JobUpdate,
    firebase_user: dict = Depends(verify_firebase_token),
    db: Session = Depends(get_db)
):
    _, recruiter = get_active_recruiter(firebase_user, db)

    job = db.scalar(
        select(Job).where(
            Job.id == job_id,
            Job.company_id == recruiter.company_id
        )
    )

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job not found in your company"
        )

    update_data = job_data.model_dump(exclude_unset=True)

    min_experience = update_data.get(
        "experience_min",
        job.experience_min
    )

    max_experience = update_data.get(
        "experience_max",
        job.experience_max
    )

    if (
        min_experience is not None
        and max_experience is not None
        and min_experience > max_experience
    ):
        raise HTTPException(
            status_code=422,
            detail="Minimum experience cannot exceed maximum experience"
        )

    min_salary = update_data.get("salary_min", job.salary_min)
    max_salary = update_data.get("salary_max", job.salary_max)

    if (
        min_salary is not None
        and max_salary is not None
        and min_salary > max_salary
    ):
        raise HTTPException(
            status_code=422,
            detail="Minimum salary cannot exceed maximum salary"
        )

    for field, value in update_data.items():
        setattr(job, field, value)

    try:
        db.commit()
        db.refresh(job)
        return job

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to update job"
        )


# Recruiter closes a job.
@router.delete(
    "/{job_id}",
    response_model=JobResponse
)
def close_job(
    job_id: int,
    firebase_user: dict = Depends(verify_firebase_token),
    db: Session = Depends(get_db)
):
    _, recruiter = get_active_recruiter(firebase_user, db)

    job = db.scalar(
        select(Job).where(
            Job.id == job_id,
            Job.company_id == recruiter.company_id
        )
    )

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job not found in your company"
        )

    job.status = "closed"
    job.is_active = False

    try:
        db.commit()
        db.refresh(job)
        return job

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to close job"
        )
