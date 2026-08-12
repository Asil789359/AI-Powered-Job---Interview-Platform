import re
from typing import Dict, List, Any

ROLE_SKILL_MATRIX = {
    "Full Stack Engineer": ["React", "Next.js", "Node.js", "Python", "FastAPI", "TypeScript", "PostgreSQL", "Docker", "REST API", "Git", "Redis", "CI/CD"],
    "Frontend Engineer": ["React", "Vue.js", "TypeScript", "CSS3", "HTML5", "Redux", "TailwindCSS", "Next.js", "Webpack", "Jest", "UI/UX", "Web Vitals"],
    "Backend Engineer": ["Python", "Java", "Go", "FastAPI", "Spring Boot", "PostgreSQL", "MongoDB", "Redis", "Kafka", "Docker", "Kubernetes", "Microservices", "System Design"],
    "Data Scientist / AI Engineer": ["Python", "PyTorch", "TensorFlow", "Pandas", "NumPy", "Scikit-Learn", "SQL", "Deep Learning", "LLMs", "NLP", "Machine Learning", "BigQuery"],
    "DevOps Engineer": ["Docker", "Kubernetes", "Terraform", "AWS", "GCP", "CI/CD", "Linux", "Bash", "Prometheus", "Grafana", "Ansible", "Python"]
}

def analyze_resume(text: str, target_role: str) -> Dict[str, Any]:
    expected_skills = ROLE_SKILL_MATRIX.get(target_role, ROLE_SKILL_MATRIX["Full Stack Engineer"])
    
    # Normalize text
    text_lower = text.lower()
    
    # Found skills
    found_skills = []
    missing_skills = []
    for skill in expected_skills:
        if re.search(r'\b' + re.escape(skill.lower()) + r'\b', text_lower):
            found_skills.append(skill)
        else:
            missing_skills.append(skill)

    # Heuristic ATS Scoring
    base_score = 50
    skill_coverage = len(found_skills) / max(len(expected_skills), 1)
    skill_score = int(skill_coverage * 35)
    
    # Structure checks
    has_contact = 5 if any(k in text_lower for k in ["email", "@", "phone", "linkedin", "github"]) else 0
    has_experience = 5 if any(k in text_lower for k in ["experience", "employment", "history", "work"]) else 0
    has_education = 5 if any(k in text_lower for k in ["education", "university", "bachelor", "degree", "bs", "ms"]) else 0
    
    ats_score = min(100, base_score + skill_score + has_contact + has_experience + has_education)
    
    # Bullet point recommendations
    bullet_improvements = [
        {
            "original": "Worked on backend APIs for the platform.",
            "improved": "Engineered high-throughput REST APIs using FastAPI and PostgreSQL, reducing query latency by 35% across 10k daily active users."
        },
        {
            "original": "Built frontend user interface using React.",
            "improved": "Developed responsive, accessible React micro-frontends with TypeScript and TailwindCSS, boosting user retention by 20%."
        },
        {
            "original": "Fixed bugs and added database features.",
            "improved": "Optimized complex SQL joins and added Redis caching layer, decreasing database load during peak traffic spikes."
        }
    ]

    recommendations = []
    if missing_skills:
        recommendations.append(f"Add key missing technologies for {target_role}: {', '.join(missing_skills[:4])}.")
    if ats_score < 75:
        recommendations.append("Quantify achievements using metrics (e.g., 'Increased efficiency by X%', 'Managed $Y budget').")
    recommendations.append("Ensure clear section headings (Experience, Technical Skills, Education) for parser readability.")
    recommendations.append("Limit resume length to 1-2 pages in clean single-column PDF format.")

    return {
        "ats_score": ats_score,
        "target_job_role": target_role,
        "parsed_skills": found_skills,
        "missing_keywords": missing_skills,
        "recommendations": recommendations,
        "bullet_improvements": bullet_improvements
    }
