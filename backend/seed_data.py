from database import SessionLocal, engine, Base
import models
import utils

def seed():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    # Seed Users
    if not db.query(models.User).first():
        candidate = models.User(
            email="user@careernexus.ai",
            hashed_password=utils.get_password_hash("password123"),
            full_name="Alex Morgan",
            role="candidate",
            target_role="Full Stack Engineer",
            experience_level="Mid Level (2-4 yrs)",
            xp=1850,
            streak=7,
            avatar_url="https://api.dicebear.com/7.x/bottts/svg?seed=Alex"
        )
        admin = models.User(
            email="admin@careernexus.ai",
            hashed_password=utils.get_password_hash("admin123"),
            full_name="Admin Supervisor",
            role="admin",
            target_role="Engineering Manager",
            experience_level="Senior (5+ yrs)",
            xp=4500,
            streak=14,
            avatar_url="https://api.dicebear.com/7.x/bottts/svg?seed=Admin"
        )
        db.add_all([candidate, admin])
        db.commit()
        print("Users seeded.")

    # Seed Coding Problems
    if not db.query(models.CodingProblem).first():
        p1 = models.CodingProblem(
            title="Two Sum",
            slug="two-sum",
            difficulty="Easy",
            category="Arrays",
            description="Given an array of integers `nums` and an integer `target`, return indices of the two numbers such that they add up to `target`.\n\nYou may assume that each input would have exactly one solution, and you may not use the same element twice.",
            input_format="nums = [2,7,11,15], target = 9",
            output_format="[0,1]",
            constraints="2 <= nums.length <= 10^4\n-10^9 <= nums[i] <= 10^9",
            sample_test_cases=[
                {"input": "[2,7,11,15]", "expected": "[0, 1]"},
                {"input": "[3,2,4]", "expected": "[1, 2]"}
            ],
            hidden_test_cases=[
                {"input": "[3,3]", "expected": "[0, 1]"}
            ],
            starter_code={
                "python": "def solution(nums):\n    # Write your solution here\n    seen = {}\n    target = 9\n    for i, num in enumerate(nums):\n        diff = target - num\n        if diff in seen:\n            return [seen[diff], i]\n        seen[num] = i\n    return []",
                "javascript": "function solution(nums) {\n    const map = new Map();\n    const target = 9;\n    for (let i = 0; i < nums.length; i++) {\n        let diff = target - nums[i];\n        if (map.has(diff)) return [map.get(diff), i];\n        map.set(nums[i], i);\n    }\n    return [];\n}"
            }
        )

        p2 = models.CodingProblem(
            title="LRU Cache Design",
            slug="lru-cache",
            difficulty="Hard",
            category="System Design",
            description="Design a data structure that follows the constraints of a Least Recently Used (LRU) cache.\n\nImplement the LRUCache class with `get(key)` and `put(key, value)` operations operating in O(1) average time complexity.",
            input_format="LRUCache(2), put(1, 1), put(2, 2), get(1), put(3, 3), get(2)",
            output_format="1, -1",
            constraints="1 <= capacity <= 3000\n0 <= key <= 10^4",
            sample_test_cases=[
                {"input": "capacity = 2", "expected": "Optimal O(1)"}
            ],
            hidden_test_cases=[
                {"input": "capacity = 5", "expected": "Optimal O(1)"}
            ],
            starter_code={
                "python": "class LRUCache:\n    def __init__(self, capacity: int):\n        self.capacity = capacity\n        self.cache = {}\n\n    def get(self, key: int) -> int:\n        return self.cache.get(key, -1)\n\n    def put(self, key: int, value: int) -> None:\n        self.cache[key] = value",
                "javascript": "class LRUCache {\n    constructor(capacity) {\n        this.capacity = capacity;\n        this.cache = new Map();\n    }\n}"
            }
        )

        p3 = models.CodingProblem(
            title="Valid Parentheses",
            slug="valid-parentheses",
            difficulty="Easy",
            category="Strings",
            description="Given a string s containing just the characters '(', ')', '{', '}', '[' and ']', determine if the input string is valid.\n\nAn input string is valid if open brackets are closed by the same type of brackets and in the correct order.",
            input_format="s = \"()[]{}\"",
            output_format="true",
            constraints="1 <= s.length <= 10^4",
            sample_test_cases=[
                {"input": "\"()[]{}\"", "expected": "True"},
                {"input": "\"(]\"", "expected": "False"}
            ],
            hidden_test_cases=[
                {"input": "\"{[]}\"", "expected": "True"}
            ],
            starter_code={
                "python": "def solution(s):\n    stack = []\n    mapping = {\")\": \"(\", \"}\": \"{\", \"]\": \"[\"}\n    for char in s:\n        if char in mapping:\n            top = stack.pop() if stack else '#'\n            if mapping[char] != top:\n                return False\n        else:\n            stack.append(char)\n    return not stack",
                "javascript": "function solution(s) {\n    const stack = [];\n    return true;\n}"
            }
        )

        p4 = models.CodingProblem(
            title="Lowest Common Ancestor in Binary Tree",
            slug="lowest-common-ancestor",
            difficulty="Medium",
            category="Trees",
            description="Given a binary tree, find the lowest common ancestor (LCA) of two given nodes in the tree.",
            input_format="root = [3,5,1,6,2,0,8], p = 5, q = 1",
            output_format="3",
            constraints="The number of nodes in the tree is in the range [2, 10^5].",
            sample_test_cases=[
                {"input": "p=5, q=1", "expected": "3"}
            ],
            hidden_test_cases=[
                {"input": "p=5, q=4", "expected": "5"}
            ],
            starter_code={
                "python": "def solution(root, p, q):\n    if not root or root == p or root == q:\n        return root\n    return root",
                "javascript": "function solution(root, p, q) {\n    return root;\n}"
            }
        )

        db.add_all([p1, p2, p3, p4])
        db.commit()
        print("Coding problems seeded.")

    # Seed Aptitude Questions
    if not db.query(models.AptitudeQuestion).first():
        q1 = models.AptitudeQuestion(
            category="Quantitative",
            question="A train 150 meters long passes a telegraph pole in 10 seconds. What is the speed of the train in km/h?",
            options=["36 km/h", "54 km/h", "72 km/h", "60 km/h"],
            correct_option=1,
            explanation="Speed = Distance / Time = 150m / 10s = 15 m/s. To convert m/s to km/h, multiply by 18/5: 15 * (18/5) = 54 km/h.",
            difficulty="Easy"
        )
        q2 = models.AptitudeQuestion(
            category="Quantitative",
            question="If 6 men and 8 boys can complete a piece of work in 10 days, while 26 men and 48 boys can do it in 2 days, find the time taken by 15 men and 20 boys to complete it.",
            options=["4 days", "5 days", "6 days", "8 days"],
            correct_option=0,
            explanation="Let 1 man's 1 day work = m, 1 boy's 1 day work = b. 6m + 8b = 1/10 and 26m + 48b = 1/2. Solving gives 15m + 20b = 1/4 -> 4 days.",
            difficulty="Hard"
        )
        q3 = models.AptitudeQuestion(
            category="Logical",
            question="Look at this series: 7, 10, 8, 11, 9, 12, ... What number should come next?",
            options=["7", "10", "12", "13"],
            correct_option=1,
            explanation="This is an alternating addition and subtraction series: +3, -2, +3, -2, +3, -2. 12 - 2 = 10.",
            difficulty="Easy"
        )
        q4 = models.AptitudeQuestion(
            category="Logical",
            question="In a certain code language, 'COMPUTER' is written as 'RFUVQNPC'. How will 'MEDICINE' be written in that code?",
            options=["EOJDJEFM", "EOJDEJFM", "MFEJDJOE", "EOJDJFEM"],
            correct_option=0,
            explanation="The reverse of the word has each letter shifted by +1, except first and last letters swapped.",
            difficulty="Medium"
        )
        q5 = models.AptitudeQuestion(
            category="Core CS",
            question="Which database isolation level prevents dirty reads but allows non-repeatable reads?",
            options=["Read Uncommitted", "Read Committed", "Repeatable Read", "Serializable"],
            correct_option=1,
            explanation="READ COMMITTED isolation level guarantees that any data read is committed at the moment it is read, preventing dirty reads.",
            difficulty="Medium"
        )
        db.add_all([q1, q2, q3, q4, q5])
        db.commit()
        print("Aptitude questions seeded.")

    db.close()

if __name__ == "__main__":
    seed()
