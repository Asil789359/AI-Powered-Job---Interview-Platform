from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from database import get_db
import models
import schemas
import utils
from services.code_executor import execute_code

router = APIRouter(prefix="/coding", tags=["Coding Challenges"])

@router.get("/problems", response_model=List[schemas.CodingProblemListResponse])
def get_problem_list(category: str = None, difficulty: str = None, db: Session = Depends(get_db)):
    query = db.query(models.CodingProblem)
    if category:
        query = query.filter(models.CodingProblem.category == category)
    if difficulty:
        query = query.filter(models.CodingProblem.difficulty == difficulty)
    return query.all()

@router.get("/problems/{slug}", response_model=schemas.CodingProblemDetailResponse)
def get_problem_detail(slug: str, db: Session = Depends(get_db)):
    problem = db.query(models.CodingProblem).filter(models.CodingProblem.slug == slug).first()
    if not problem:
        raise HTTPException(status_code=404, detail="Coding problem not found")
    return problem

@router.post("/execute", response_model=schemas.CodeExecutionResponse)
def submit_code_solution(
    data: schemas.CodeExecutionRequest,
    current_user: models.User = Depends(utils.get_current_user),
    db: Session = Depends(get_db)
):
    problem = db.query(models.CodingProblem).filter(models.CodingProblem.id == data.problem_id).first()
    if not problem:
        raise HTTPException(status_code=404, detail="Problem not found")

    result = execute_code(
        language=data.language,
        code=data.code,
        sample_test_cases=problem.sample_test_cases or [],
        hidden_test_cases=problem.hidden_test_cases or []
    )

    submission = models.CodeSubmission(
        user_id=current_user.id,
        problem_id=problem.id,
        language=data.language,
        code=data.code,
        status=result["status"],
        runtime_ms=result["runtime_ms"],
        memory_kb=result["memory_kb"],
        passed_test_cases=result["passed_test_cases"],
        total_test_cases=result["total_test_cases"]
    )
    db.add(submission)

    # Auto-update DSA tracker if solved
    tracker = db.query(models.DsaTracker).filter(
        models.DsaTracker.user_id == current_user.id,
        models.DsaTracker.problem_id == problem.id
    ).first()

    if not tracker:
        tracker = models.DsaTracker(
            user_id=current_user.id,
            problem_id=problem.id,
            status="Mastered" if result["status"] == "Accepted" else "Attempted"
        )
        db.add(tracker)
    else:
        if result["status"] == "Accepted":
            tracker.status = "Mastered"

    if result["status"] == "Accepted":
        current_user.xp += 100

    db.commit()

    return result
