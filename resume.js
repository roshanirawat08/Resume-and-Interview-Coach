const form = document.getElementById("resumeForm");

form.addEventListener("submit", async function (event) {
    event.preventDefault();

    const resumeFile = document.getElementById("resume").files[0];
    const jobRole = document.getElementById("jobRole").value.trim();
    const result = document.getElementById("result");

    if (!resumeFile) {
        result.innerHTML = "<p>Please select a PDF resume.</p>";
        return;
    }

    if (!jobRole) {
        result.innerHTML = "<p>Please enter your target job role.</p>";
        return;
    }

    result.innerHTML = `
        <div class="loading">
            <h3>🔍 Analyzing your resume...</h3>
            <p>Please wait.</p>
        </div>
    `;

    const formData = new FormData();

    formData.append("resume", resumeFile);
    formData.append("job_role", jobRole);

    try {

        const response = await fetch(
            "http://127.0.0.1:8000/analyze-resume",
            {
                method: "POST",
                body: formData
            }
        );

        const data = await response.json();

        if (!response.ok || !data.success) {

            result.innerHTML = `
                <div class="error-box">
                    ❌ ${data.message || "Something went wrong."}
                </div>
            `;

            return;
        }

        const feedback = data.ai_feedback || {
            overall_feedback: "Resume analysis completed.",
            strengths: [],
            weaknesses: [],
            improvements: []
        };

        const foundSkills = data.skills_found || [];
        const missingSkills = data.skills_missing || [];
        const suggestions = data.suggestions || [];


        // Save target role for Interview Coach
        localStorage.setItem("targetJobRole", data.job_role);


        result.innerHTML = `

            <div class="analysis-header">

                <h2>📊 Resume Analysis</h2>

                <p>
                    Your resume has been analyzed for the role of
                    <strong>${data.job_role}</strong>.
                </p>

            </div>


            <!-- SCORE -->

            <div class="score-card">

                <div>

                    <h3>Resume Score</h3>

                    <p class="score-text">
                        ${data.resume_score}/100
                    </p>

                </div>

                <div class="score-circle">
                    ${data.resume_score}
                </div>

            </div>


            <!-- SKILLS FOUND -->

            <div class="analysis-card">

                <h3>✅ Skills Found</h3>

                <div class="skill-list">

                    ${
                        foundSkills.length > 0
                        ? foundSkills.map(
                            skill =>
                            `<span class="skill found">${skill}</span>`
                        ).join("")
                        : "<p>No matching skills detected.</p>"
                    }

                </div>

            </div>


            <!-- SKILLS TO CONSIDER -->

            <div class="analysis-card">

                <h3>⚠️ Skills to Consider</h3>

                <div class="skill-list">

                    ${
                        missingSkills.length > 0
                        ? missingSkills.map(
                            skill =>
                            `<span class="skill missing">${skill}</span>`
                        ).join("")
                        : "<p>No additional skills detected.</p>"
                    }

                </div>

            </div>


            <!-- AI FEEDBACK -->

            <div class="analysis-card">

                <h3>🤖 AI Feedback</h3>

                <p>
                    ${feedback.overall_feedback}
                </p>

            </div>


            <!-- STRENGTHS -->

            <div class="analysis-card">

                <h3>💪 Strengths</h3>

                ${
                    feedback.strengths.length > 0
                    ? `
                        <ul>
                            ${feedback.strengths.map(
                                item => `<li>${item}</li>`
                            ).join("")}
                        </ul>
                    `
                    : "<p>No strengths detected.</p>"
                }

            </div>


            <!-- WEAKNESSES -->

            <div class="analysis-card">

                <h3>🔎 Areas to Improve</h3>

                ${
                    feedback.weaknesses.length > 0
                    ? `
                        <ul>
                            ${feedback.weaknesses.map(
                                item => `<li>${item}</li>`
                            ).join("")}
                        </ul>
                    `
                    : "<p>No major weaknesses detected.</p>"
                }

            </div>


            <!-- SUGGESTIONS -->

            <div class="analysis-card">

                <h3>💡 Suggestions</h3>

                ${
                    suggestions.length > 0
                    ? `
                        <ul>
                            ${suggestions.map(
                                item => `<li>${item}</li>`
                            ).join("")}
                        </ul>
                    `
                    : "<p>No additional suggestions.</p>"
                }

            </div>


            <!-- INTERVIEW CONNECTION -->

            <div class="analysis-card interview-connection">

                <h3>🎤 Ready for Your Interview?</h3>

                <p>
                    Practice interview questions for your target role.
                </p>

                <button onclick="goToInterview()">
                    Practice Interview →
                </button>

            </div>

        `;

    } catch (error) {

        console.error(error);

        result.innerHTML = `
            <div class="error-box">
                ❌ Could not connect to the backend.
                <br><br>
                Make sure FastAPI is running.
            </div>
        `;
    }
});


function goToInterview() {

    const role = document.getElementById("jobRole").value.trim();

    if (role) {
        localStorage.setItem("targetJobRole", role);
    }

    window.location.href = "interview.html";
}