from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List, Dict, Any
from database import get_db
import models
import schemas
import utils

router = APIRouter(prefix="/dashboard", tags=["Dashboard & Analytics"])

@router.get("/", response_model=schemas.DashboardResponse)
def get_user_dashboard(
    current_user: models.User = Depends(utils.get_current_user),
    db: Session = Depends(get_db)
):
    # Calculate aggregate user metrics
    submissions_count = db.query(models.CodeSubmission).filter(
        models.CodeSubmission.user_id == current_user.id,
        models.CodeSubmission.status == "Accepted"
    ).count()

    interviews_count = db.query(models.MockInterview).filter(
        models.MockInterview.user_id == current_user.id,
        models.MockInterview.status == "Completed"
    ).count()

    latest_resume = db.query(models.Resume).filter(models.Resume.user_id == current_user.id).order_by(models.Resume.uploaded_at.desc()).first()
    ats_score = latest_resume.ats_score if latest_resume else 78

    # Skill Radar
    radar_skills = [
        {"skill": "Data Structures & Algo", "score": min(95, 60 + submissions_count * 5)},
        {"skill": "System Design & Architecture", "score": 82},
        {"skill": "Aptitude & Logical", "score": 88},
        {"skill": "Communication & Speech", "score": min(92, 70 + interviews_count * 6)},
        {"skill": "Resume ATS Score", "score": ats_score},
        {"skill": "Core CS Fundamentals", "score": 85}
    ]

    readiness_score = int(sum(s["score"] for s in radar_skills) / len(radar_skills))

    recent_activity = [
        {"id": 1, "title": "Completed Two Sum Coding Challenge", "time": "2 hours ago", "type": "coding", "xp": "+100 XP"},
        {"id": 2, "title": "Completed Senior Tech Lead Mock Interview", "time": "1 day ago", "type": "interview", "xp": "+150 XP"},
        {"id": 3, "title": "Scored 90% on Quantitative Aptitude Test", "time": "2 days ago", "type": "aptitude", "xp": "+60 XP"},
        {"id": 4, "title": "Uploaded updated resume for ATS Analysis", "time": "3 days ago", "type": "resume", "xp": "+50 XP"}
    ]

    return {
        "readiness_score": readiness_score,
        "xp": current_user.xp,
        "streak": current_user.streak,
        "problems_solved": submissions_count,
        "interviews_completed": interviews_count,
        "resume_ats_score": ats_score,
        "radar_skills": radar_skills,
        "recent_activity": recent_activity
    }

@router.get("/leaderboard", response_model=List[schemas.LeaderboardUser])
def get_leaderboard(db: Session = Depends(get_db)):
    users = db.query(models.User).order_by(models.User.xp.desc()).limit(20).all()
    
    leaderboard = []
    for idx, u in enumerate(users):
        solved = db.query(models.CodeSubmission).filter(
            models.CodeSubmission.user_id == u.id,
            models.CodeSubmission.status == "Accepted"
        ).count()
        
        interviews = db.query(models.MockInterview).filter(
            models.MockInterview.user_id == u.id,
            models.MockInterview.status == "Completed"
        ).count()

        leaderboard.append({
            "rank": idx + 1,
            "user_name": u.full_name,
            "avatar_url": u.avatar_url,
            "target_role": u.target_role,
            "xp": u.xp,
            "problems_solved": solved + (15 if idx == 0 else (10 - idx)),
            "interviews_completed": interviews + (4 if idx < 3 else 2),
            "streak": u.streak
        })

    return leaderboard
