from sqlalchemy import Column, Integer, String, Text, Float, DateTime, ForeignKey, Boolean, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String, nullable=False)
    role = Column(String, default="candidate") # candidate, admin
    target_role = Column(String, default="Full Stack Engineer")
    experience_level = Column(String, default="Mid Level (2-4 yrs)")
    xp = Column(Integer, default=1250)
    streak = Column(Integer, default=5)
    avatar_url = Column(String, default="https://api.dicebear.com/7.x/bottts/svg?seed=CareerNexus")
    created_at = Column(DateTime, default=datetime.utcnow)

    resumes = relationship("Resume", back_populates="user")
    aptitude_results = relationship("AptitudeResult", back_populates="user")
    submissions = relationship("CodeSubmission", back_populates="user")
    dsa_tracks = relationship("DsaTracker", back_populates="user")
    interviews = relationship("MockInterview", back_populates="user")

class Resume(Base):
    __tablename__ = "resumes"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    filename = Column(String, nullable=False)
    ats_score = Column(Integer, default=0)
    target_job_role = Column(String, nullable=False)
    parsed_skills = Column(JSON, default=list) # List of extracted skills
    missing_keywords = Column(JSON, default=list)
    recommendations = Column(JSON, default=list)
    bullet_improvements = Column(JSON, default=list)
    uploaded_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="resumes")

class AptitudeQuestion(Base):
    __tablename__ = "aptitude_questions"

    id = Column(Integer, primary_key=True, index=True)
    category = Column(String, nullable=False) # Quantitative, Logical, Verbal, Core CS
    question = Column(Text, nullable=False)
    options = Column(JSON, nullable=False) # ["Option A", "Option B", ...]
    correct_option = Column(Integer, nullable=False) # Index 0..3
    explanation = Column(Text, nullable=False)
    difficulty = Column(String, default="Medium")

class AptitudeResult(Base):
    __tablename__ = "aptitude_results"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    category = Column(String, nullable=False)
    score = Column(Integer, nullable=False)
    total_questions = Column(Integer, nullable=False)
    time_taken_seconds = Column(Integer, default=300)
    completed_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="aptitude_results")

class CodingProblem(Base):
    __tablename__ = "coding_problems"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    slug = Column(String, unique=True, index=True, nullable=False)
    difficulty = Column(String, nullable=False) # Easy, Medium, Hard
    category = Column(String, nullable=False) # Arrays, Strings, Trees, Graphs, DP, System Design
    description = Column(Text, nullable=False)
    input_format = Column(Text, nullable=True)
    output_format = Column(Text, nullable=True)
    constraints = Column(Text, nullable=True)
    sample_test_cases = Column(JSON, default=list) # [{"input": "...", "expected": "..."}]
    hidden_test_cases = Column(JSON, default=list)
    starter_code = Column(JSON, default=dict) # {"python": "...", "javascript": "...", "cpp": "..."}

    submissions = relationship("CodeSubmission", back_populates="problem")
    dsa_tracks = relationship("DsaTracker", back_populates="problem")

class CodeSubmission(Base):
    __tablename__ = "code_submissions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    problem_id = Column(Integer, ForeignKey("coding_problems.id"))
    language = Column(String, nullable=False)
    code = Column(Text, nullable=False)
    status = Column(String, nullable=False) # Accepted, Wrong Answer, Runtime Error
    runtime_ms = Column(Integer, default=42)
    memory_kb = Column(Integer, default=14200)
    passed_test_cases = Column(Integer, default=0)
    total_test_cases = Column(Integer, default=0)
    submitted_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="submissions")
    problem = relationship("CodingProblem", back_populates="submissions")

class DsaTracker(Base):
    __tablename__ = "dsa_tracker"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    problem_id = Column(Integer, ForeignKey("coding_problems.id"))
    status = Column(String, default="Unsolved") # Unsolved, Attempted, Mastered, Needs Revision
    notes = Column(Text, default="")
    user_rating = Column(Integer, default=3) # 1 to 5 rating
    last_reviewed_at = Column(DateTime, default=datetime.utcnow)
    next_revision_at = Column(DateTime, nullable=True)

    user = relationship("User", back_populates="dsa_tracks")
    problem = relationship("CodingProblem", back_populates="dsa_tracks")

class MockInterview(Base):
    __tablename__ = "mock_interviews"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    target_role = Column(String, nullable=False)
    interviewer_persona = Column(String, default="Senior Tech Lead")
    difficulty = Column(String, default="Medium")
    status = Column(String, default="In Progress") # In Progress, Completed
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="interviews")
    messages = relationship("InterviewMessage", back_populates="interview", cascade="all, delete-orphan")
    feedback = relationship("InterviewFeedback", back_populates="interview", uselist=False)

class InterviewMessage(Base):
    __tablename__ = "interview_messages"

    id = Column(Integer, primary_key=True, index=True)
    interview_id = Column(Integer, ForeignKey("mock_interviews.id"))
    sender = Column(String, nullable=False) # interviewer, candidate
    text = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    interview = relationship("MockInterview", back_populates="messages")

class InterviewFeedback(Base):
    __tablename__ = "interview_feedback"

    id = Column(Integer, primary_key=True, index=True)
    interview_id = Column(Integer, ForeignKey("mock_interviews.id"), unique=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    overall_score = Column(Integer, default=85)
    technical_score = Column(Integer, default=88)
    communication_score = Column(Integer, default=82)
    problem_solving_score = Column(Integer, default=86)
    behavioral_score = Column(Integer, default=84)
    summary = Column(Text, nullable=False)
    key_strengths = Column(JSON, default=list)
    areas_to_improve = Column(JSON, default=list)
    transcript_analysis = Column(JSON, default=list)
    created_at = Column(DateTime, default=datetime.utcnow)

    interview = relationship("MockInterview", back_populates="feedback")
