from pydantic import BaseModel, EmailStr
from typing import List, Optional, Dict, Any
from datetime import datetime

# --- Auth Schemas ---
class UserRegister(BaseModel):
    email: str
    password: str
    full_name: str
    target_role: Optional[str] = "Full Stack Engineer"
    experience_level: Optional[str] = "Mid Level (2-4 yrs)"

class UserLogin(BaseModel):
    email: str
    password: str

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: Dict[str, Any]

class UserResponse(BaseModel):
    id: int
    email: str
    full_name: str
    role: str
    target_role: str
    experience_level: str
    xp: int
    streak: int
    avatar_url: str
    created_at: datetime

    class Config:
        from_attributes = True

# --- Resume Schemas ---
class ResumeAnalysisRequest(BaseModel):
    target_job_role: str
    resume_text: Optional[str] = None

class ResumeResponse(BaseModel):
    id: int
    filename: str
    ats_score: int
    target_job_role: str
    parsed_skills: List[str]
    missing_keywords: List[str]
    recommendations: List[str]
    bullet_improvements: List[Dict[str, str]]
    uploaded_at: datetime

    class Config:
        from_attributes = True

# --- Aptitude Schemas ---
class AptitudeQuestionResponse(BaseModel):
    id: int
    category: str
    question: str
    options: List[str]
    difficulty: str

class AptitudeSubmitRequest(BaseModel):
    category: str
    answers: Dict[int, int] # question_id -> selected_option_index
    time_taken_seconds: int

class AptitudeResultResponse(BaseModel):
    id: int
    category: str
    score: int
    total_questions: int
    percentage: float
    time_taken_seconds: int
    explanations: List[Dict[str, Any]]

# --- Coding Schemas ---
class CodingProblemListResponse(BaseModel):
    id: int
    title: str
    slug: str
    difficulty: str
    category: str

class CodingProblemDetailResponse(BaseModel):
    id: int
    title: str
    slug: str
    difficulty: str
    category: str
    description: str
    input_format: Optional[str]
    output_format: Optional[str]
    constraints: Optional[str]
    sample_test_cases: List[Dict[str, Any]]
    starter_code: Dict[str, str]

class CodeExecutionRequest(BaseModel):
    problem_id: int
    language: str
    code: str

class CodeExecutionResponse(BaseModel):
    status: str
    runtime_ms: int
    memory_kb: int
    passed_test_cases: int
    total_test_cases: int
    test_results: List[Dict[str, Any]]

# --- DSA Tracker Schemas ---
class DsaTrackUpdateRequest(BaseModel):
    problem_id: int
    status: str # Unsolved, Attempted, Mastered, Needs Revision
    notes: Optional[str] = ""

class DsaTrackResponse(BaseModel):
    problem_id: int
    title: str
    difficulty: str
    category: str
    status: str
    notes: str
    last_reviewed_at: datetime

# --- Mock Interview Schemas ---
class InterviewStartRequest(BaseModel):
    target_role: str
    interviewer_persona: str
    difficulty: str

class InterviewMessageRequest(BaseModel):
    interview_id: int
    text: str

class InterviewMessageResponse(BaseModel):
    sender: str
    text: str
    created_at: datetime

class InterviewFeedbackResponse(BaseModel):
    overall_score: int
    technical_score: int
    communication_score: int
    problem_solving_score: int
    behavioral_score: int
    summary: str
    key_strengths: List[str]
    areas_to_improve: List[str]
    transcript_analysis: List[Dict[str, Any]]

# --- Dashboard & Leaderboard Schemas ---
class DashboardResponse(BaseModel):
    readiness_score: int
    xp: int
    streak: int
    problems_solved: int
    interviews_completed: int
    resume_ats_score: int
    radar_skills: List[Dict[str, Any]]
    recent_activity: List[Dict[str, Any]]

class LeaderboardUser(BaseModel):
    rank: int
    user_name: str
    avatar_url: str
    target_role: str
    xp: int
    problems_solved: int
    interviews_completed: int
    streak: int
