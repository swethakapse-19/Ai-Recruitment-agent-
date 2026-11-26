
import json

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.security import verify_firebase_token
from app.db.database import get_db
from app.models.user import User
from app.models.candidate import Candidate
from app.models.resume import Resume
from app.models.job import Job
from app.services.job_matching_service import match_candidate_to_jobs


router = APIRouter(
    prefix="/matching",
    tags=["Job Matching"]
)


def parse_json_list(value):
    """Safely parse a stored JSON list."""

    if not value:
        return []

    try:
        parsed = json.loads(value)

        if isinstance(parsed, list):
            return parsed

        if isinstance(parsed, dict):
            return [parsed]

    except (json.JSONDecodeError, TypeError):
        pass

    return []


def parse_candidate_skills(value):
    """Read candidate skills stored as JSON or comma-separated text."""

    if not value:
        return []

    parsed = parse_json_list(value)

    if parsed:
        return [
            str(skill)
            for skill in parsed
            if str(skill).strip()
        ]

    return [
        skill.strip()
        for skill in value.split(",")
        if skill.strip()
    ]


@router.get("/jobs")
def get_matched_jobs(
    token: dict = Depends(verify_firebase_token),
    db: Session = Depends(get_db)
):
    """
    Return published jobs ranked by their match with
    the authenticated candidate's analyzed resume.
    """

    # 1. Find the authenticated user.
    firebase_uid = token.get("uid")

    user = db.scalar(
        select(User).where(
            User.firebase_uid == firebase_uid,
            User.is_active.is_(True)
        )
    )

    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User profile not found. Please complete registration."
        )

    # 2. Only candidates can use job matching.
    if user.role != "candidate":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only candidate accounts can access job matching."
        )

    # 3. Load the candidate profile.
    candidate = db.scalar(
        select(Candidate).where(
            Candidate.user_id == user.id,
            Candidate.is_active.is_(True)
        )
    )

    if not candidate:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Candidate profile not found."
        )

    # 4. Load the candidate's latest active resume.
    resume = db.scalar(
        select(Resume)
        .where(
            Resume.candidate_id == candidate.id,
            Resume.is_active.is_(True)
        )
        .order_by(Resume.uploaded_at.desc())
        .limit(1)
    )

    if not resume:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Please upload your resume before finding matched jobs."
        )

    if not resume.extracted_text:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please analyze your resume before finding matched jobs."
        )

    # 5. Retrieve active, published jobs.
    jobs = db.scalars(
        select(Job)
        .where(
            Job.status == "published",
            Job.is_active.is_(True)
        )
        .order_by(Job.created_at.desc())
        .limit(20)
    ).all()

    if not jobs:
        return {
            "message": "No published jobs are currently available.",
            "total": 0,
            "matches": []
        }

    # 6. Prepare candidate information for matching.
    candidate_data = {
        "skills": (
            parse_json_list(resume.parsed_skills)
            or parse_candidate_skills(candidate.skills)
        ),
        "education": parse_json_list(resume.parsed_education),
        "experience": parse_json_list(resume.parsed_experience),
        "projects": parse_json_list(resume.parsed_projects),
        "extracted_text": resume.extracted_text or "",
        "summary": candidate.summary or "",
        "experience_years": candidate.experience_years
    }

    # 7. Prepare job information for the matching service.
    job_data = [
        {
            "id": job.id,
            "title": job.title,
            "description": job.description or "",
            "requirements": job.requirements or "",
            "skills_required": job.skills_required or "",
            "experience_min": job.experience_min,
            "experience_max": job.experience_max
        }
        for job in jobs
    ]

    # 8. Calculate job matches.
    matching_results = match_candidate_to_jobs(
        candidate_data,
        job_data
    )

    # 9. Combine matching results with job information.
    jobs_by_id = {
        job.id: job
        for job in jobs
    }

    response_matches = []

    for match in matching_results:
        job = jobs_by_id.get(match["job_id"])

        if not job:
            continue

        response_matches.append({
            "job_id": job.id,
            "title": job.title,
            "description": job.description,
            "requirements": job.requirements,
            "responsibilities": job.responsibilities,
            "location": job.location,
            "employment_type": job.employment_type,
            "experience_min": job.experience_min,
            "experience_max": job.experience_max,
            "salary_min": (
                float(job.salary_min)
                if job.salary_min is not None
                else None
            ),
            "salary_max": (
                float(job.salary_max)
                if job.salary_max is not None
                else None
            ),
            "skills_required": job.skills_required,
            "match_score": match["match_score"],
            "matched_skills": match["matched_skills"],
            "missing_skills": match["missing_skills"],
            "experience_fit": match["experience_fit"],
            "reason": match["reason"]
        })

    return {
        "message": "Job matching completed successfully.",
        "total": len(response_matches),
        "matches": response_matches
    }
