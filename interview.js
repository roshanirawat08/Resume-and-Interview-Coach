const form = document.getElementById("interviewForm");
const questionArea = document.getElementById("questionArea");

let currentRole = "";
let questionNumber = 0;
let totalScore = 0;

const savedRole = localStorage.getItem("targetJobRole");

if (savedRole) {
    document.getElementById("interviewRole").value = savedRole;
}


// Start interview
form.addEventListener("submit", async function (event) {

    event.preventDefault();

    currentRole =
        document.getElementById("interviewRole").value.trim();

    if (!currentRole) {
        return;
    }

    localStorage.setItem("targetJobRole", currentRole);

    questionNumber = 0;
    totalScore = 0;

    await getNextQuestion();
});


// Get next question
async function getNextQuestion() {

    questionNumber++;

    questionArea.innerHTML = `
        <div class="loading">
            <h3>🎤 Preparing Question ${questionNumber}...</h3>
            <p>Please wait.</p>
        </div>
    `;

    try {

        const response = await fetch(
            "http://127.0.0.1:8000/interview/start",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    job_role: currentRole
                })
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {

            questionArea.innerHTML = `
                <div class="error-box">
                    ❌ ${data.message || "Unable to get question."}
                </div>
            `;

            return;
        }

        showQuestion(data.question);

    } catch (error) {

        console.error(error);

        questionArea.innerHTML = `
            <div class="error-box">
                ❌ Could not connect to the backend.
            </div>
        `;
    }
}


// Display question
function showQuestion(question) {

    questionArea.innerHTML = `

        <div class="interview-progress">

            <strong>
                Question ${questionNumber} of 5
            </strong>

            <div class="progress-bar">
                <div
                    class="progress-fill"
                    style="width: ${(questionNumber / 5) * 100}%">
                </div>
            </div>

        </div>


        <div class="analysis-card interview-question-card">

            <div class="question-number">
                Question ${questionNumber}
            </div>

            <h2>
                ❓ ${question}
            </h2>

            <label for="answer">
                📝 Your Answer
            </label>

            <textarea
                id="answer"
                rows="8"
                placeholder="Type your answer here..."
            ></textarea>

            <button onclick="submitAnswer()">
                Submit Answer
            </button>

        </div>

        <div id="feedback"></div>
    `;
}


// Submit answer
async function submitAnswer() {

    const answerElement =
        document.getElementById("answer");

    const feedback =
        document.getElementById("feedback");

    const answer =
        answerElement.value.trim();

    if (!answer) {

        feedback.innerHTML = `
            <div class="error-box">
                Please enter your answer first.
            </div>
        `;

        return;
    }

    feedback.innerHTML = `
        <div class="loading">
            <h3>🤖 Evaluating your answer...</h3>
        </div>
    `;

    try {

        const response = await fetch(
            "http://127.0.0.1:8000/interview/evaluate",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    answer: answer
                })
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {

            feedback.innerHTML = `
                <div class="error-box">
                    ❌ Unable to evaluate answer.
                </div>
            `;

            return;
        }

        totalScore += data.score || 0;

        feedback.innerHTML = `

            <div class="analysis-card interview-feedback">

                <h2>🤖 Feedback</h2>

                <div class="answer-score">
                    Score: ${data.score}/100
                </div>

                <p>
                    ${data.feedback}
                </p>

                ${
                    questionNumber < 5
                    ? `
                        <button onclick="getNextQuestion()">
                            Next Question →
                        </button>
                    `
                    : `
                        <button onclick="showFinalResult()">
                            View Final Result
                        </button>
                    `
                }

            </div>
        `;

    } catch (error) {

        console.error(error);

        feedback.innerHTML = `
            <div class="error-box">
                ❌ Could not connect to the backend.
            </div>
        `;
    }
}


// Final result
function showFinalResult() {

    const finalScore =
        Math.round(totalScore / 5);

    let message = "";

    if (finalScore >= 80) {

        message =
            "Excellent performance! You appear well prepared for interviews.";

    } else if (finalScore >= 60) {

        message =
            "Good performance! Continue practicing to improve your confidence.";

    } else {

        message =
            "Keep practicing. Focus on giving detailed answers with practical examples.";
    }


    questionArea.innerHTML = `

        <div class="analysis-card final-result">

            <div class="final-icon">
                🎉
            </div>

            <h2>
                Interview Complete!
            </h2>

            <p>
                Your overall interview score
            </p>

            <div class="final-score">
                ${finalScore}/100
            </div>

            <p>
                ${message}
            </p>

            <button onclick="restartInterview()">
                🔄 Start New Interview
            </button>

        </div>

    `;
}


// Restart
function restartInterview() {

    questionNumber = 0;
    totalScore = 0;

    questionArea.innerHTML = "";

    document.getElementById("interviewRole").focus();
}