from fastapi import FastAPI, UploadFile, File, Form
from fastapi.middleware.cors import CORSMiddleware
from pypdf import PdfReader
import io
import random

app = FastAPI()

# Allow frontend to communicate with backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# -----------------------------
# HOME
# -----------------------------

@app.get("/")
def home():
    return {
        "message": "AI Resume & Interview Coach Backend is running!"
    }


# -----------------------------
# BASIC AI FEEDBACK
# -----------------------------

def generate_ai_feedback(resume_text, job_role):

    feedback = {
        "overall_feedback": (
            f"Your resume was analyzed for the role of {job_role}."
        ),

        "strengths": [
            "Technical skills are included.",
            "Resume content was successfully extracted.",
            "Projects and skills can be highlighted further."
        ],

        "weaknesses": [
            "Some sections may need more detailed descriptions.",
            "Project descriptions could include measurable results."
        ],

        "improvements": [
            "Use clear and concise bullet points.",
            "Mention technologies used in each project.",
            "Add measurable achievements where possible."
        ]
    }

    return feedback


# -----------------------------
# RESUME ANALYZER
# -----------------------------

@app.post("/analyze-resume")
async def analyze_resume(
    resume: UploadFile = File(...),
    job_role: str = Form(...)
):

    if not resume.filename.lower().endswith(".pdf"):
        return {
            "success": False,
            "message": "Please upload a PDF resume."
        }

    pdf_data = await resume.read()

    try:

        reader = PdfReader(io.BytesIO(pdf_data))

        resume_text = ""

        for page in reader.pages:

            text = page.extract_text()

            if text:
                resume_text += text + "\n"

    except Exception:

        return {
            "success": False,
            "message": "Could not read the PDF."
        }


    # Skills
    skills = [
        "python",
        "sql",
        "java",
        "javascript",
        "html",
        "css",
        "pandas",
        "numpy",
        "machine learning",
        "data analysis",
        "power bi",
        "mysql",
        "excel",
        "git",
        "github",
        "c++",
        "react",
        "fastapi",
        "flask"
    ]

    resume_lower = resume_text.lower()

    found_skills = []

    for skill in skills:

        if skill in resume_lower:
            found_skills.append(skill)


    missing_skills = []

    for skill in skills:

        if skill not in resume_lower:
            missing_skills.append(skill)


    # Resume score
    resume_score = int(
        (len(found_skills) / len(skills)) * 100
    )


    # Suggestions
    suggestions = []

    if missing_skills:

        suggestions.append(
            "Consider developing relevant technical skills such as: "
            + ", ".join(missing_skills[:5])
        )

    if len(resume_text) < 1000:

        suggestions.append(
            "Your resume appears short. Consider adding more details about your projects, skills, and experience."
        )

    if "project" not in resume_lower:

        suggestions.append(
            "Consider adding a Projects section."
        )

    if "education" not in resume_lower:

        suggestions.append(
            "Consider adding an Education section."
        )

    if "experience" not in resume_lower:

        suggestions.append(
            "Consider adding internship or experience details."
        )

    if not suggestions:

        suggestions.append(
            "Your resume has a good basic structure. Continue improving it with measurable achievements."
        )


    # Feedback
    ai_feedback = generate_ai_feedback(
        resume_text,
        job_role
    )


    return {

        "success": True,

        "message": "Resume analyzed successfully!",

        "job_role": job_role,

        "resume_score": resume_score,

        "skills_found": found_skills,

        "skills_missing": missing_skills,

        "suggestions": suggestions,

        "ai_feedback": ai_feedback,

        "resume_text_length": len(resume_text)
    }


# -----------------------------
# INTERVIEW QUESTIONS
# -----------------------------

@app.post("/interview/start")
async def start_interview(data: dict):

    job_role = data.get("job_role", "")

    if not job_role:

        return {
            "success": False,
            "message": "Please enter a job role."
        }


    questions = {

    "python developer": [
        "Explain the difference between a list and a tuple in Python.",
        "What are functions in Python and why are they useful?",
        "What is exception handling in Python?",
        "Explain the concept of object-oriented programming in Python.",
        "What is the difference between == and is in Python?"
    ],

    "data analyst": [
        "What is the difference between SQL and Excel for data analysis?",
        "What is a pivot table and when would you use it?",
        "Explain the difference between mean, median, and mode.",
        "What is data cleaning and why is it important?",
        "How would you handle missing data in a dataset?"
    ],

    "web developer": [
        "What is the difference between HTML, CSS, and JavaScript?",
        "What is responsive web design?",
        "What is the difference between frontend and backend development?",
        "What is an API?",
        "Explain the purpose of CSS selectors."
    ],

    "software developer": [
        "Explain the software development life cycle.",
        "What is object-oriented programming?",
        "What is version control and why is Git useful?",
        "What is the difference between a bug and an error?",
        "How do you approach debugging a program?"
    ],

    "machine learning engineer": [
        "What is supervised learning? Give an example.",
        "What is the difference between classification and regression?",
        "What is overfitting?",
        "Why do we split data into training and testing sets?",
        "What is feature engineering?"
    ]
}


    

    role_questions = questions.get(job_role.lower())

    if role_questions:
        question = random.choice(role_questions)
    else:
        question = f"Why are you interested in working as a {job_role}?"


    return {

        "success": True,

        "job_role": job_role,

        "question": question
    }


# -----------------------------
# INTERVIEW ANSWER EVALUATION
# -----------------------------

@app.post("/interview/evaluate")
async def evaluate_answer(data: dict):

    answer = data.get("answer", "").strip()

    if not answer:
        return {
            "success": False,
            "feedback": "Please provide an answer."
        }

    words = answer.split()
    word_count = len(words)

    answer_lower = answer.lower()

    # Technical keywords
    technical_words = [
        "example",
        "because",
        "therefore",
        "method",
        "function",
        "data",
        "process",
        "system",
        "project",
        "technology",
        "algorithm",
        "database",
        "application",
        "solution"
    ]

    technical_count = sum(
        1 for word in technical_words
        if word in answer_lower
    )

    has_example = (
        "example" in answer_lower
        or "for instance" in answer_lower
        or "such as" in answer_lower
    )

    # Score
    score = 0

    if word_count >= 10:
        score += 30

    if word_count >= 30:
        score += 20

    if technical_count >= 2:
        score += 25

    if technical_count >= 4:
        score += 10

    if has_example:
        score += 15

    score = min(score, 100)

    # Feedback
    feedback_points = []

    if word_count < 10:
        feedback_points.append(
            "Your answer is too short. Try explaining your reasoning."
        )
    elif word_count < 30:
        feedback_points.append(
            "Your answer has a good start, but add more detail."
        )
    else:
        feedback_points.append(
            "Your answer provides a reasonable amount of detail."
        )

    if technical_count < 2:
        feedback_points.append(
            "Try using more relevant technical terms."
        )
    else:
        feedback_points.append(
            "Good use of relevant technical concepts."
        )

    if has_example:
        feedback_points.append(
            "Good job including an example."
        )
    else:
        feedback_points.append(
            "Consider adding a practical example to strengthen your answer."
        )

    return {
        "success": True,
        "score": score,
        "feedback": " ".join(feedback_points)
    }