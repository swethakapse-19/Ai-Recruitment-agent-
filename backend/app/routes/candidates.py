
import json
from pathlib import Path
from uuid import uuid4

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    status,
    UploadFile,
    File
)
from fastapi.responses import FileResponse
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import verify_firebase_token
from app.db.database import get_db

from app.models.user import User
from app.models.candidate import Candidate
from app.models.resume import Resume

from app.schemas.candidate import (
    CandidateUpdate,
    CandidateResponse
)

from app.schemas.resume import (
    ResumeResponse,
    ResumeAnalysisResponse
)

from app.services.resume_ai_service import analyze_resume


router = APIRouter(
    prefix="/candidates",
    tags=["Candidates"]
)


# Resume storage configuration.
BACKEND_DIR = Path(__file__).resolve().parents[2]
UPLOAD_DIR = BACKEND_DIR / "uploads" / "resumes"
MAX_FILE_SIZE = 5 * 1024 * 1024


# Safely delete an old resume file.
def delete_resume_file(file_path: Path) -> None:
    try:
        if file_path.is_file():
            file_path.unlink()
    except OSError:
        # Database operations should not be reported as failed
        # just because an old file could not be deleted.
        pass


# Find the logged-in candidate's profile.
def get_existing_candidate(
    firebase_user: dict,
    db: Session
) -> Candidate:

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
            detail="Your account is inactive. Please contact support."
        )

    if user.role != "candidate":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only candidates can access this profile"
        )

    candidate = db.scalar(
        select(Candidate).where(
            Candidate.user_id == user.id
        )
    )

    if not candidate or not candidate.is_active:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Candidate profile not found"
        )

    return candidate


# Get the logged-in candidate's professional profile.
@router.get(
    "/me",
    response_model=CandidateResponse
)
def read_my_candidate_profile(
    firebase_user: dict = Depends(verify_firebase_token),
    db: Session = Depends(get_db)
):
    return get_existing_candidate(firebase_user, db)


# Update the logged-in candidate's professional profile.
@router.patch(
    "/me",
    response_model=CandidateResponse
)
def update_my_candidate_profile(
    profile_data: CandidateUpdate,
    firebase_user: dict = Depends(verify_firebase_token),
    db: Session = Depends(get_db)
):
    candidate = get_existing_candidate(firebase_user, db)

    update_data = profile_data.model_dump(
        exclude_unset=True
    )

    for field, value in update_data.items():
        setattr(candidate, field, value)

    try:
        db.commit()
        db.refresh(candidate)

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to update candidate profile"
        )

    return candidate


# Upload or replace the logged-in candidate's resume.
@router.post(
    "/me/resume",
    response_model=ResumeResponse,
    status_code=status.HTTP_201_CREATED
)
def upload_my_resume(
    file: UploadFile = File(...),
    firebase_user: dict = Depends(verify_firebase_token),
    db: Session = Depends(get_db)
):
    candidate = get_existing_candidate(firebase_user, db)

    original_name = Path(file.filename or "").name

    if not original_name:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please select a PDF file"
        )

    if Path(original_name).suffix.lower() != ".pdf":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only PDF files are allowed"
        )

    candidate_folder = UPLOAD_DIR / str(candidate.id)
    candidate_folder.mkdir(parents=True, exist_ok=True)

    stored_name = f"{uuid4().hex}.pdf"
    file_path = candidate_folder / stored_name

    file_size = 0
    file_signature = b""
    database_committed = False

    try:
        # Save the uploaded file in chunks.
        with file_path.open("wb") as output_file:

            while True:
                chunk = file.file.read(1024 * 1024)

                if not chunk:
                    break

                file_size += len(chunk)

                if file_size > MAX_FILE_SIZE:
                    raise HTTPException(
                        status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                        detail="Resume file must not exceed 5 MB"
                    )

                if len(file_signature) < 5:
                    file_signature += chunk[:5 - len(file_signature)]

                output_file.write(chunk)

        # Validate the actual PDF file signature.
        if file_signature != b"%PDF-":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="The selected file is not a valid PDF"
            )

        # Find existing active resumes.
        old_resumes = db.scalars(
            select(Resume).where(
                Resume.candidate_id == candidate.id,
                Resume.is_active.is_(True)
            )
        ).all()

        # Keep the old resume records but deactivate them.
        for old_resume in old_resumes:
            old_resume.is_active = False

        relative_path = (
            Path("uploads") /
            "resumes" /
            str(candidate.id) /
            stored_name
        ).as_posix()

        new_resume = Resume(
            candidate_id=candidate.id,
            file_name=original_name,
            file_url=relative_path,
            file_type="application/pdf",
            is_active=True
        )

        db.add(new_resume)

        # Update the candidate profile's resume reference.
        candidate.resume_url = "/candidates/me/resume/file"

        # Save database changes.
        db.commit()
        database_committed = True

        db.refresh(new_resume)

        # Delete old physical files only after the new resume
        # has been successfully committed.
        for old_resume in old_resumes:
            old_filename = Path(old_resume.file_url).name
            old_file_path = candidate_folder / old_filename

            delete_resume_file(old_file_path)

        return new_resume

    except HTTPException:
        if not database_committed:
            db.rollback()

            delete_resume_file(file_path)

        raise

    except Exception:
        if not database_committed:
            db.rollback()

            delete_resume_file(file_path)

            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Unable to upload resume"
            )

        # The database commit succeeded. Do not delete the new
        # file or report the upload as failed.
        return new_resume

    finally:
        file.file.close()


# Get the logged-in candidate's resume details.
@router.get(
    "/me/resume",
    response_model=ResumeResponse
)
def read_my_resume(
    firebase_user: dict = Depends(verify_firebase_token),
    db: Session = Depends(get_db)
):
    candidate = get_existing_candidate(firebase_user, db)

    resume = db.scalar(
        select(Resume).where(
            Resume.candidate_id == candidate.id,
            Resume.is_active.is_(True)
        ).order_by(
            Resume.uploaded_at.desc()
        )
    )

    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No resume has been uploaded"
        )

    return resume


# View or download the logged-in candidate's resume.
@router.get("/me/resume/file")
def download_my_resume(
    firebase_user: dict = Depends(verify_firebase_token),
    db: Session = Depends(get_db)
):
    candidate = get_existing_candidate(firebase_user, db)

    resume = db.scalar(
        select(Resume).where(
            Resume.candidate_id == candidate.id,
            Resume.is_active.is_(True)
        ).order_by(
            Resume.uploaded_at.desc()
        )
    )

    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No resume has been uploaded"
        )

    file_path = (
        UPLOAD_DIR /
        str(candidate.id) /
        Path(resume.file_url).name
    )

    if not file_path.is_file():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume file could not be found"
        )

    return FileResponse(
        path=file_path,
        media_type="application/pdf",
        filename=resume.file_name
    )


# Remove the logged-in candidate's uploaded resume.
@router.delete("/me/resume")
def remove_my_resume(
    firebase_user: dict = Depends(verify_firebase_token),
    db: Session = Depends(get_db)
):
    candidate = get_existing_candidate(firebase_user, db)

    resume = db.scalar(
        select(Resume).where(
            Resume.candidate_id == candidate.id,
            Resume.is_active.is_(True)
        ).order_by(
            Resume.uploaded_at.desc()
        )
    )

    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="No resume has been uploaded"
        )

    file_path = (
        UPLOAD_DIR /
        str(candidate.id) /
        Path(resume.file_url).name
    )

    try:
        # Remove the resume reference from the candidate profile.
        candidate.resume_url = None

        # Delete the resume database record.
        db.delete(resume)

        db.commit()

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to remove resume"
        )

    # Delete the actual PDF file after the database commit.
    delete_resume_file(file_path)

    return {
        "message": "Resume removed successfully"
    }


# Analyze the logged-in candidate's resume using Gemini AI.
@router.post(
    "/me/resume/analyze",
    response_model=ResumeAnalysisResponse
)
def analyze_my_resume(
    firebase_user: dict = Depends(verify_firebase_token),
    db: Session = Depends(get_db)
):
    candidate = get_existing_candidate(firebase_user, db)

    resume = db.scalar(
        select(Resume).where(
            Resume.candidate_id == candidate.id,
            Resume.is_active.is_(True)
        ).order_by(
            Resume.uploaded_at.desc()
        )
    )

    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Please upload a resume before requesting AI analysis"
        )

    file_path = (
        UPLOAD_DIR /
        str(candidate.id) /
        Path(resume.file_url).name
    )

    if not file_path.is_file():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Resume file could not be found"
        )

    try:
        # Extract resume text and analyze it with Gemini.
        analysis = analyze_resume(file_path)

        # Save extracted resume text.
        resume.extracted_text = analysis["extracted_text"]

        # Save AI-generated skills.
        resume.parsed_skills = json.dumps(
            analysis["skills"],
            ensure_ascii=False
        )

        # Save AI-generated education.
        resume.parsed_education = json.dumps(
            analysis["education"],
            ensure_ascii=False
        )

        # Save actual professional experience separately.
        resume.parsed_experience = json.dumps(
            analysis["experience"],
            ensure_ascii=False
        )

        # Save academic, personal and independent projects separately.
        resume.parsed_projects = json.dumps(
            analysis["projects"],
            ensure_ascii=False
        )

        db.commit()
        db.refresh(resume)

        return {
            "message": "Resume analyzed successfully",
            "resume_id": resume.id,
            "summary": analysis["summary"],
            "skills": analysis["skills"],
            "education": analysis["education"],
            "experience": analysis["experience"],
            "projects": analysis["projects"]
        }

    except ValueError as exc:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(exc)
        )

    except RuntimeError as exc:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=str(exc)
        )

    except Exception:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Unable to analyze resume"
        )
