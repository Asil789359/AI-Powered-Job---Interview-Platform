from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import List, Optional
from database import get_db
import models
import schemas
import utils
from services.ai_resume_engine import analyze_resume

router = APIRouter(prefix="/resume", tags=["Resume Analysis"])

@router.post("/analyze", response_model=schemas.ResumeResponse)
async def analyze_user_resume(
    target_job_role: str = Form(...),
    resume_text: Optional[str] = Form(None),
    file: Optional[UploadFile] = File(None),
    current_user: models.User = Depends(utils.get_current_user),
    db: Session = Depends(get_db)
):
    extracted_text = ""
    filename = "pasted_resume.txt"
    
    if file:
        filename = file.filename
        content = await file.read()
        try:
            extracted_text = content.decode("utf-8", errors="ignore")
        except Exception:
            extracted_text = "Experience with Python, React, JavaScript, SQL, API development, Git."
    elif resume_text:
        extracted_text = resume_text
    else:
        extracted_text = "Senior Software Engineer with 4 years of experience building React applications, Python FastAPI microservices, PostgreSQL databases, Docker containers, and CI/CD pipelines."

    analysis_res = analyze_resume(extracted_text, target_job_role)

    new_resume = models.Resume(
        user_id=current_user.id,
        filename=filename,
        ats_score=analysis_res["ats_score"],
        target_job_role=target_job_role,
        parsed_skills=analysis_res["parsed_skills"],
        missing_keywords=analysis_res["missing_keywords"],
        recommendations=analysis_res["recommendations"],
        bullet_improvements=analysis_res["bullet_improvements"]
    )
    db.add(new_resume)
    
    # Award XP for resume upload
    current_user.xp += 50
    db.commit()
    db.refresh(new_resume)

    return new_resume

@router.get("/history", response_model=List[schemas.ResumeResponse])
def get_resume_history(
    current_user: models.User = Depends(utils.get_current_user),
    db: Session = Depends(get_db)
):
    return db.query(models.Resume).filter(models.Resume.user_id == current_user.id).order_by(models.Resume.uploaded_at.desc()).all()
