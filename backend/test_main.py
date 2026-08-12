from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_root_endpoint():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["status"] == "online"

def test_login_and_me():
    # Login as seed candidate
    login_res = client.post("/api/v1/auth/login", json={
        "email": "user@careernexus.ai",
        "password": "password123"
    })
    assert login_res.status_code == 200
    token = login_res.json()["access_token"]
    assert token is not None

    # Access /auth/me
    me_res = client.get("/api/v1/auth/me", headers={"Authorization": f"Bearer {token}"})
    assert me_res.status_code == 200
    assert me_res.json()["email"] == "user@careernexus.ai"

def test_resume_analysis():
    login_res = client.post("/api/v1/auth/login", json={
        "email": "user@careernexus.ai",
        "password": "password123"
    })
    token = login_res.json()["access_token"]

    res = client.post("/api/v1/resume/analyze", 
        data={"target_job_role": "Full Stack Engineer", "resume_text": "Experienced with Python, FastAPI, React, PostgreSQL, Docker, Git."},
        headers={"Authorization": f"Bearer {token}"}
    )
    assert res.status_code == 200
    assert "ats_score" in res.json()
    assert res.json()["ats_score"] > 60

def test_aptitude_questions():
    res = client.get("/api/v1/aptitude/questions/Quantitative")
    assert res.status_code == 200
    assert len(res.json()) > 0

def test_coding_problems():
    res = client.get("/api/v1/coding/problems")
    assert res.status_code == 200
    assert len(res.json()) > 0
