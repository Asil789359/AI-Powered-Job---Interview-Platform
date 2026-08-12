import random
from typing import List, Dict, Any

PERSONA_PROMPTS = {
    "Senior Tech Lead": {
        "greeting": "Hello! I'm Alex, Senior Tech Lead here. Let's start with your background and dive deep into technical architecture and clean code principles.",
        "questions": [
            "Could you walk me through a challenging technical problem you solved recently and how you made the key architecture trade-offs?",
            "How do you handle microservice database consistency in a distributed system during network partition events?",
            "Explain how you would design a rate limiter middleware for a high-traffic API handling 100,000 requests per second.",
            "What strategies do you employ for indexing and query optimization when database queries start slowing down?"
        ]
    },
    "HR & Behavioral Specialist": {
        "greeting": "Hi there! I'm Sarah from Talent Acquisition. I'd love to learn more about your career journey, teamwork style, and leadership approach.",
        "questions": [
            "Tell me about a time you had a significant disagreement with a product manager or team member. How did you resolve it?",
            "Can you describe a situation where a project deadline was at risk and how you prioritized deliverables?",
            "What motivates you most in a software engineering role, and how do you handle constructive feedback?",
            "Where do you see your technical leadership evolving over the next 3 to 5 years?"
        ]
    },
    "System Architect": {
        "greeting": "Welcome! I'm Marcus, Principal System Architect. Today we'll focus on scalability, system resilience, and distributed data systems.",
        "questions": [
            "How would you design an end-to-end global URL shortener (like Bitly) to handle 1 billion links with 99.999% availability?",
            "Compare WebSocket vs. Server-Sent Events vs. Long Polling for real-time notifications in a financial trading dashboard.",
            "How do you approach database sharding vs. read-replicas when scaling a relational database past write capacity limits?",
            "Explain how idempotency keys prevent duplicate payments in distributed payment processing systems."
        ]
    }
}

def generate_next_interviewer_turn(persona: str, target_role: str, message_history: List[Dict[str, str]]) -> str:
    persona_data = PERSONA_PROMPTS.get(persona, PERSONA_PROMPTS["Senior Tech Lead"])
    candidate_messages = [m for m in message_history if m.get("sender") == "candidate"]
    
    if not candidate_messages:
        return persona_data["greeting"] + " " + persona_data["questions"][0]
    
    turn_count = len(candidate_messages)
    if turn_count < len(persona_data["questions"]):
        # Dynamic response acknowledging candidate's answer
        prev_answer = candidate_messages[-1].get("text", "")
        acknowledgment = f"Great points regarding '{prev_answer[:40]}...'. " if len(prev_answer) > 10 else "Thank you for explaining that. "
        next_q = persona_data["questions"][turn_count]
        return acknowledgment + next_q
    else:
        return "That covers all my main technical questions! Thank you for the insightful discussion. You can now click 'Finish Interview' to generate your detailed AI evaluation report."

def evaluate_interview(persona: str, target_role: str, message_history: List[Dict[str, str]]) -> Dict[str, Any]:
    candidate_messages = [m for m in message_history if m.get("sender") == "candidate"]
    total_words = sum(len(m.get("text", "").split()) for m in candidate_messages)
    
    # Calculate scores based on metrics & response length
    avg_length = total_words / max(len(candidate_messages), 1)
    
    technical_score = min(96, max(72, int(75 + avg_length * 0.3)))
    communication_score = min(95, max(70, int(78 + (20 if 15 <= avg_length <= 80 else 5))))
    problem_solving_score = min(98, max(75, int(80 + random.randint(3, 12))))
    behavioral_score = min(94, max(74, int(82 + random.randint(2, 10))))
    
    overall_score = int((technical_score + communication_score + problem_solving_score + behavioral_score) / 4)
    
    key_strengths = [
        "Articulated technical design decisions with clear rationale and trade-offs.",
        "Demonstrated solid understanding of system bottlenecks, caching, and database design.",
        "Maintained structured answer format (Situation, Task, Action, Result) during behavioral queries."
    ]
    
    areas_to_improve = [
        "Include more concrete numerical metrics when describing project impact.",
        "Elaborate further on error handling and edge cases in high-throughput scenarios.",
        "Pace responses to allow structured pauses between high-level architectural concepts."
    ]
    
    transcript_analysis = []
    for idx, m in enumerate(candidate_messages):
        transcript_analysis.append({
            "turn": idx + 1,
            "answer_snippet": m.get("text", "")[:120] + "...",
            "feedback": "Strong structure. Good use of domain terminology.",
            "sentiment": "Confident"
        })

    return {
        "overall_score": overall_score,
        "technical_score": technical_score,
        "communication_score": communication_score,
        "problem_solving_score": problem_solving_score,
        "behavioral_score": behavioral_score,
        "summary": f"Candidate demonstrated strong readiness for {target_role} during the {persona} interview module. Showed clear communication and technical depth.",
        "key_strengths": key_strengths,
        "areas_to_improve": areas_to_improve,
        "transcript_analysis": transcript_analysis
    }
