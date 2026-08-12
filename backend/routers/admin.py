from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Dict, Any
from database import get_db
import models
import schemas
import utils

router = APIRouter(prefix="/admin", tags=["Admin Panel"])

@router.get("/stats")
def get_admin_system_stats(
    admin_user: models.User = Depends(utils.get_current_admin),
    db: Session = Depends(get_db)
):
    total_users = db.query(models.User).count()
    total_problems = db.query(models.CodingProblem).count()
    total_submissions = db.query(models.CodeSubmission).count()
    total_interviews = db.query(models.MockInterview).count()
    total_resumes = db.query(models.Resume).count()

    return {
        "total_users": total_users,
        "total_problems": total_problems,
        "total_submissions": total_submissions,
        "total_interviews": total_interviews,
        "total_resumes": total_resumes,
        "system_health": "Healthy",
        "cpu_usage_percent": 18.4,
        "memory_usage_percent": 34.2
    }

@router.post("/problem")
def add_coding_problem(
    data: Dict[str, Any],
    admin_user: models.User = Depends(utils.get_current_admin),
    db: Session = Depends(get_db)
):
    new_prob = models.CodingProblem(
        title=data.get("title", "New Problem"),
        slug=data.get("slug", "new-problem"),
        difficulty=data.get("difficulty", "Medium"),
        category=data.get("category", "Arrays"),
        description=data.get("description", ""),
        input_format=data.get("input_format", ""),
        output_format=data.get("output_format", ""),
        constraints=data.get("constraints", ""),
        sample_test_cases=data.get("sample_test_cases", []),
        hidden_test_cases=data.get("hidden_test_cases", []),
        starter_code=data.get("starter_code", {})
    )
    db.add(new_prob)
    db.commit()
    db.refresh(new_prob)
    return {"message": "Problem added successfully", "problem_id": new_prob.id}

@router.post("/aptitude")
def add_aptitude_question(
    data: Dict[str, Any],
    admin_user: models.User = Depends(utils.get_current_admin),
    db: Session = Depends(get_db)
):
    new_q = models.AptitudeQuestion(
        category=data.get("category", "Quantitative"),
        question=data.get("question", ""),
        options=data.get("options", []),
        correct_option=data.get("correct_option", 0),
        explanation=data.get("explanation", ""),
        difficulty=data.get("difficulty", "Medium")
    )
    db.add(new_q)
    db.commit()
    db.refresh(new_q)
    return {"message": "Aptitude question added successfully", "id": new_q.id}
