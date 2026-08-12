from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime
from database import get_db
import models
import schemas
import utils

router = APIRouter(prefix="/dsa-tracker", tags=["DSA Problem Tracker"])

@router.get("/", response_model=List[schemas.DsaTrackResponse])
def get_user_dsa_tracker(
    current_user: models.User = Depends(utils.get_current_user),
    db: Session = Depends(get_db)
):
    problems = db.query(models.CodingProblem).all()
    tracker_entries = db.query(models.DsaTracker).filter(models.DsaTracker.user_id == current_user.id).all()
    tracker_map = {t.problem_id: t for t in tracker_entries}

    response_list = []
    for p in problems:
        entry = tracker_map.get(p.id)
        response_list.append({
            "problem_id": p.id,
            "title": p.title,
            "difficulty": p.difficulty,
            "category": p.category,
            "status": entry.status if entry else "Unsolved",
            "notes": entry.notes if entry else "",
            "last_reviewed_at": entry.last_reviewed_at if entry else datetime.utcnow()
        })
    return response_list

@router.post("/update", response_model=schemas.DsaTrackResponse)
def update_dsa_problem_status(
    data: schemas.DsaTrackUpdateRequest,
    current_user: models.User = Depends(utils.get_current_user),
    db: Session = Depends(get_db)
):
    problem = db.query(models.CodingProblem).filter(models.CodingProblem.id == data.problem_id).first()
    if not problem:
        raise HTTPException(status_code=404, detail="Problem not found")

    tracker = db.query(models.DsaTracker).filter(
        models.DsaTracker.user_id == current_user.id,
        models.DsaTracker.problem_id == problem.id
    ).first()

    if not tracker:
        tracker = models.DsaTracker(
            user_id=current_user.id,
            problem_id=problem.id,
            status=data.status,
            notes=data.notes
        )
        db.add(tracker)
    else:
        tracker.status = data.status
        tracker.notes = data.notes
        tracker.last_reviewed_at = datetime.utcnow()

    db.commit()
    db.refresh(tracker)

    return {
        "problem_id": problem.id,
        "title": problem.title,
        "difficulty": problem.difficulty,
        "category": problem.category,
        "status": tracker.status,
        "notes": tracker.notes,
        "last_reviewed_at": tracker.last_reviewed_at
    }
