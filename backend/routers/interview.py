from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Dict, Any
from database import get_db
import models
import schemas
import utils
from services.ai_interview_engine import generate_next_interviewer_turn, evaluate_interview

router = APIRouter(prefix="/interview", tags=["AI Mock Interview"])

@router.post("/start")
def start_interview_session(
    data: schemas.InterviewStartRequest,
    current_user: models.User = Depends(utils.get_current_user),
    db: Session = Depends(get_db)
):
    interview = models.MockInterview(
        user_id=current_user.id,
        target_role=data.target_role,
        interviewer_persona=data.interviewer_persona,
        difficulty=data.difficulty,
        status="In Progress"
    )
    db.add(interview)
    db.commit()
    db.refresh(interview)

    # Initial AI Question
    initial_text = generate_next_interviewer_turn(data.interviewer_persona, data.target_role, [])
    init_msg = models.InterviewMessage(
        interview_id=interview.id,
        sender="interviewer",
        text=initial_text
    )
    db.add(init_msg)
    db.commit()

    return {
        "interview_id": interview.id,
        "target_role": interview.target_role,
        "interviewer_persona": interview.interviewer_persona,
        "initial_message": initial_text
    }

@router.post("/message")
def send_candidate_message(
    data: schemas.InterviewMessageRequest,
    current_user: models.User = Depends(utils.get_current_user),
    db: Session = Depends(get_db)
):
    interview = db.query(models.MockInterview).filter(
        models.MockInterview.id == data.interview_id,
        models.MockInterview.user_id == current_user.id
    ).first()
    
    if not interview:
        raise HTTPException(status_code=404, detail="Interview session not found")

    # Add candidate response
    user_msg = models.InterviewMessage(
        interview_id=interview.id,
        sender="candidate",
        text=data.text
    )
    db.add(user_msg)
    db.commit()

    # Get conversation history
    messages = db.query(models.InterviewMessage).filter(models.InterviewMessage.interview_id == interview.id).order_by(models.InterviewMessage.created_at.asc()).all()
    msg_history = [{"sender": m.sender, "text": m.text} for m in messages]

    # Generate AI interviewer turn
    ai_reply_text = generate_next_interviewer_turn(interview.interviewer_persona, interview.target_role, msg_history)
    
    ai_msg = models.InterviewMessage(
        interview_id=interview.id,
        sender="interviewer",
        text=ai_reply_text
    )
    db.add(ai_msg)
    db.commit()

    return {
        "reply": ai_reply_text
    }

@router.post("/{interview_id}/finish", response_model=schemas.InterviewFeedbackResponse)
def finish_and_evaluate_interview(
    interview_id: int,
    current_user: models.User = Depends(utils.get_current_user),
    db: Session = Depends(get_db)
):
    interview = db.query(models.MockInterview).filter(
        models.MockInterview.id == interview_id,
        models.MockInterview.user_id == current_user.id
    ).first()

    if not interview:
        raise HTTPException(status_code=404, detail="Interview not found")

    interview.status = "Completed"
    
    messages = db.query(models.InterviewMessage).filter(models.InterviewMessage.interview_id == interview_id).order_by(models.InterviewMessage.created_at.asc()).all()
    msg_history = [{"sender": m.sender, "text": m.text} for m in messages]

    eval_data = evaluate_interview(interview.interviewer_persona, interview.target_role, msg_history)

    feedback = models.InterviewFeedback(
        interview_id=interview.id,
        user_id=current_user.id,
        overall_score=eval_data["overall_score"],
        technical_score=eval_data["technical_score"],
        communication_score=eval_data["communication_score"],
        problem_solving_score=eval_data["problem_solving_score"],
        behavioral_score=eval_data["behavioral_score"],
        summary=eval_data["summary"],
        key_strengths=eval_data["key_strengths"],
        areas_to_improve=eval_data["areas_to_improve"],
        transcript_analysis=eval_data["transcript_analysis"]
    )
    db.add(feedback)
    
    # Award XP
    current_user.xp += 150
    db.commit()
    db.refresh(feedback)

    return feedback

@router.get("/{interview_id}/feedback", response_model=schemas.InterviewFeedbackResponse)
def get_interview_feedback(
    interview_id: int,
    current_user: models.User = Depends(utils.get_current_user),
    db: Session = Depends(get_db)
):
    feedback = db.query(models.InterviewFeedback).filter(models.InterviewFeedback.interview_id == interview_id).first()
    if not feedback:
        raise HTTPException(status_code=404, detail="Feedback not found")
    return feedback
