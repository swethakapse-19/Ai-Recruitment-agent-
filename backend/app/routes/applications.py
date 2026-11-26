
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.security import verify_firebase_token
from app.db.database import get_db

from app.models.user import User
from app.models.candidate import Candidate
from app.models.recruiter import Recruiter
from app.models.company import Company
from app.models.job import Job
from app.models.application import Application
from app.models.resume import Resume

from app.schemas.application import (
    ApplicationCreate,
    ApplicationResponse,
    ApplicationStatusUpdate,
    MyApplicationResponse,
    RecruiterApplicationResponse
)

from app.services.email_service import send_shortlist_email
from app.services.candidate_screening_service import (
    screen_candidate_resume
)


router = APIRouter(
    prefix="/applications",
    tags=["Applications"]
)


# Identify the logged-in user.
def get_existing_user(
    firebase_user: dict,
    db: Session
) -> User:

    firebase_uid = firebase_user.get("uid")

    if not firebase_uid:
        raise HTTPException(
            status_code=400,
            detail="Firebase account must have a UID"
        )

    user = db.scalar(
        select(User).where(
            User.firebase_uid == firebase_uid
        )
    )

    if not user or not user.is_active:
        raise HTTPException(
            status_code=404,
            detail="Active user profile not found"
        )

    return user


# Verify that the logged-in user is an active candidate.
def get_active_candidate(
    firebase_user: dict,
    db: Session
):
    user = get_existing_user(firebase_user, db)

    if user.role != "candidate":
        raise HTTPException(
            status_code=403,
            detail="Only candidates can submit applications"
        )

    candidate = db.scalar(
        select(Candidate).where(
            Candidate.user_id == user.id,
            Candidate.is_active.is_(True)
        )
    )

    if not candidate:
        raise HTTPException(
            status_code=403,
            detail="Active candidate profile not found"
        )

    return user, candidate


# Verify that the logged-in user is an active recruiter.
def get_active_recruiter(
    firebase_user: dict,
    db: Session
):
    user = get_existing_user(firebase_user, db)

    if user.role != "recruiter":
        raise HTTPException(
            status_code=403,
            detail="Only recruiters can manage applications"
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


# Candidate applies for a published job.
@router.post(
    "/",
    response_model=ApplicationResponse,
    status_code=status.HTTP_201_CREATED
)
def create_application(
    application_data: ApplicationCreate,
    firebase_user: dict = Depends(verify_firebase_token),
    db: Session = Depends(get_db)
):
    _, candidate = get_active_candidate(firebase_user, db)

    job = db.scalar(
        select(Job).where(
            Job.id == application_data.job_id,
            Job.status == "published",
            Job.is_active.is_(True)
        )
    )

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Published job not found"
        )

    existing_application = db.scalar(
        select(Application).where(
            Application.candidate_id == candidate.id,
            Application.job_id == job.id
        )
    )

    if existing_application:
        raise HTTPException(
            status_code=409,
            detail="You have already applied for this job"
        )

    application = Application(
        candidate_id=candidate.id,
        job_id=job.id,
        cover_letter=application_data.cover_letter,
        status="submitted"
    )

    try:
        db.add(application)
        db.commit()
        db.refresh(application)

        return application

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=409,
            detail="Unable to submit a duplicate application"
        )

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to submit application"
        )


# Candidate views their submitted applications.
@router.get(
    "/my-applications",
    response_model=list[MyApplicationResponse]
)
def get_my_applications(
    firebase_user: dict = Depends(verify_firebase_token),
    db: Session = Depends(get_db)
):
    _, candidate = get_active_candidate(firebase_user, db)

    statement = (
        select(Application, Job)
        .join(Job, Application.job_id == Job.id)
        .where(
            Application.candidate_id == candidate.id
        )
        .order_by(Application.applied_at.desc())
    )

    results = db.execute(statement).all()

    applications = []

    for application, job in results:
        applications.append({
            "id": application.id,
            "candidate_id": application.candidate_id,
            "job_id": application.job_id,
            "cover_letter": application.cover_letter,
            "status": application.status,
            "match_score": application.match_score,
            "recruiter_notes": application.recruiter_notes,
            "applied_at": application.applied_at,
            "updated_at": application.updated_at,
            "job": {
                "id": job.id,
                "title": job.title,
                "location": job.location,
                "employment_type": job.employment_type,
                "company_id": job.company_id
            }
        })

    return applications


# Recruiter views applications for jobs belonging to their company.
@router.get(
    "/recruiter",
    response_model=list[RecruiterApplicationResponse]
)
def get_recruiter_applications(
    firebase_user: dict = Depends(verify_firebase_token),
    db: Session = Depends(get_db)
):
    _, recruiter = get_active_recruiter(firebase_user, db)

    statement = (
        select(Application, Candidate, Job)
        .join(
            Candidate,
            Application.candidate_id == Candidate.id
        )
        .join(
            Job,
            Application.job_id == Job.id
        )
        .where(
            Job.company_id == recruiter.company_id
        )
        .order_by(Application.applied_at.desc())
    )

    results = db.execute(statement).all()

    applications = []

    for application, candidate, job in results:
        applications.append({
            "id": application.id,
            "candidate_id": application.candidate_id,
            "job_id": application.job_id,
            "cover_letter": application.cover_letter,
            "status": application.status,
            "match_score": application.match_score,
            "recruiter_notes": application.recruiter_notes,
            "applied_at": application.applied_at,
            "updated_at": application.updated_at,
            "candidate": {
                "id": candidate.id,
                "headline": candidate.headline,
                "location": candidate.location,
                "experience_years": candidate.experience_years,
                "education": candidate.education,
                "skills": candidate.skills,
                "resume_url": candidate.resume_url,
                "summary": candidate.summary
            },
            "job": {
                "id": job.id,
                "title": job.title,
                "location": job.location,
                "employment_type": job.employment_type,
                "company_id": job.company_id
            }
        })

    return applications


# Recruiter updates an application status.
# Sends an email when the application changes to shortlisted.
@router.patch(
    "/{application_id}/status",
    response_model=ApplicationResponse
)
def update_application_status(
    application_id: int,
    status_data: ApplicationStatusUpdate,
    firebase_user: dict = Depends(verify_firebase_token),
    db: Session = Depends(get_db)
):
    _, recruiter = get_active_recruiter(firebase_user, db)

    statement = (
        select(Application, Job, Candidate, User)
        .join(
            Job,
            Application.job_id == Job.id
        )
        .join(
            Candidate,
            Application.candidate_id == Candidate.id
        )
        .join(
            User,
            Candidate.user_id == User.id
        )
        .where(
            Application.id == application_id,
            Job.company_id == recruiter.company_id
        )
    )

    result = db.execute(statement).first()

    if not result:
        raise HTTPException(
            status_code=404,
            detail="Application not found in your company"
        )

    application, job, candidate, candidate_user = result

    previous_status = application.status
    new_status = status_data.status

    application.status = new_status

    try:
        db.commit()
        db.refresh(application)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to update application status"
        )

    # Send email only when the status changes to shortlisted.
    if previous_status != "shortlisted" and new_status == "shortlisted":
        candidate_name = (
            candidate_user.full_name
            or candidate_user.email.split("@")[0]
        )

        send_shortlist_email(
            recipient_email=candidate_user.email,
            candidate_name=candidate_name,
            job_title=job.title
        )

    return application


# Recruiter runs AI-assisted screening for an application.
# This endpoint does not change the application status.
@router.post("/{application_id}/screen")
def screen_application(
    application_id: int,
    firebase_user: dict = Depends(verify_firebase_token),
    db: Session = Depends(get_db)
):
    _, recruiter = get_active_recruiter(firebase_user, db)

    # Verify that the application belongs to the recruiter's company.
    statement = (
        select(Application, Job, Candidate)
        .join(
            Job,
            Application.job_id == Job.id
        )
        .join(
            Candidate,
            Application.candidate_id == Candidate.id
        )
        .where(
            Application.id == application_id,
            Job.company_id == recruiter.company_id
        )
    )

    result = db.execute(statement).first()

    if not result:
        raise HTTPException(
            status_code=404,
            detail="Application not found in your company"
        )

    application, job, candidate = result

    # Get the latest active resume belonging to this candidate.
    resume = db.scalar(
        select(Resume)
        .where(
            Resume.candidate_id == candidate.id,
            Resume.is_active.is_(True)
        )
        .order_by(Resume.uploaded_at.desc())
        .limit(1)
    )

    if not resume or not resume.extracted_text:
        raise HTTPException(
            status_code=409,
            detail=(
                "The candidate must upload and analyze their resume "
                "before AI screening can be performed."
            )
        )

    job_information = {
        "title": job.title,
        "description": job.description,
        "requirements": job.requirements,
        "responsibilities": job.responsibilities,
        "skills_required": job.skills_required,
        "experience_min": job.experience_min,
        "experience_max": job.experience_max,
        "employment_type": job.employment_type,
        "location": job.location
    }

    try:
        screening_result = screen_candidate_resume(
            resume=resume,
            job=job_information
        )

        return {
            "application_id": application.id,
            "candidate_id": candidate.id,
            "job_id": job.id,
            "job_title": job.title,
            "screening": screening_result,
            "notice": (
                "AI-generated observations are advisory only. "
                "The recruiter must independently review the candidate. "
                "No application status has been changed."
            )
        }

    except ValueError as error:
        raise HTTPException(
            status_code=422,
            detail=str(error)
        )

    except RuntimeError as error:
        raise HTTPException(
            status_code=503,
            detail=str(error)
        )
