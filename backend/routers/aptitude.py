from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from database import get_db
import models
import schemas
import utils

router = APIRouter(prefix="/aptitude", tags=["Aptitude Tests"])

@router.get("/questions/{category}", response_model=List[schemas.AptitudeQuestionResponse])
def get_questions_by_category(category: str, db: Session = Depends(get_db)):
    questions = db.query(models.AptitudeQuestion).filter(models.AptitudeQuestion.category == category).all()
    if not questions:
        # Fallback query all
        questions = db.query(models.AptitudeQuestion).all()
    return questions

@router.post("/submit", response_model=schemas.AptitudeResultResponse)
def submit_aptitude_test(
    data: schemas.AptitudeSubmitRequest,
    current_user: models.User = Depends(utils.get_current_user),
    db: Session = Depends(get_db)
):
    questions = db.query(models.AptitudeQuestion).filter(models.AptitudeQuestion.id.in_(list(data.answers.keys()))).all()
    
    correct_count = 0
    explanations = []
    
    for q in questions:
        selected = data.answers.get(q.id)
        is_correct = (selected == q.correct_option)
        if is_correct:
            correct_count += 1
            
        explanations.append({
            "question_id": q.id,
            "question": q.question,
            "selected_option": q.options[selected] if selected is not None and selected < len(q.options) else "Skipped",
            "correct_option": q.options[q.correct_option],
            "is_correct": is_correct,
            "explanation": q.explanation
        })

    total = len(questions) if questions else 1
    percentage = round((correct_count / total) * 100, 1)

    result = models.AptitudeResult(
        user_id=current_user.id,
        category=data.category,
        score=correct_count,
        total_questions=total,
        time_taken_seconds=data.time_taken_seconds
    )
    db.add(result)
    
    # Award XP
    current_user.xp += (correct_count * 15)
    db.commit()
    db.refresh(result)

    return {
        "id": result.id,
        "category": result.category,
        "score": correct_count,
        "total_questions": total,
        "percentage": percentage,
        "time_taken_seconds": data.time_taken_seconds,
        "explanations": explanations
    }
