
/* DIGITAL DEPENDENCY - IMPROVED JAVASCRIPT */

'use strict';

// Get HTML elements
const $ = id => document.getElementById(id);

// Save and load browser data
function saveData(key, value) {
    localStorage.setItem("dd_" + key, JSON.stringify(value));
}

function getData(key, fallback) {
    try {
        return JSON.parse(localStorage.getItem("dd_" + key)) ?? fallback;
    } catch {
        return fallback;
    }
}

// Theme: Dark and Light Mode
function setTheme(theme) {
    document.documentElement.setAttribute(
        "data-bs-theme", theme
    );

    const button = $("theme");

    if (button) {
        button.textContent =
            theme === "dark" ? "☀️ Light Mode" : "🌙 Dark Mode";
    }
}

setTheme(getData("theme", "light"));

if ($("theme")) {
    $("theme").addEventListener("click", () => {
        const current =
            document.documentElement.getAttribute("data-bs-theme");

        const next = current === "dark" ? "light" : "dark";

        saveData("theme", next);
        setTheme(next);
    });
}

// Navigation active page
document.querySelectorAll(".nav-link").forEach(link => {
    if (link.href === window.location.href) {
        link.classList.add("active");
    }
});

// Assessment questions
const questions = [
    "Do you check your phone immediately after waking up?",
    "Do you spend more time online than planned?",
    "Do you check notifications while studying?",
    "Do you use your phone before sleeping?",
    "Do you feel distracted without your phone?",
    "Does screen time affect your sleep?",
    "Do you use your phone during meals?",
    "Do you scroll when you feel bored?",
    "Is it difficult to stop using social media?",
    "Do you ignore other activities because of screens?"
];

if ($("questions")) {
    $("questions").innerHTML = questions.map((q, i) => `
        <div class="card p-3 mb-3">
            <h5>${i + 1}. ${q}</h5>
            ${["Never", "Sometimes", "Often", "Always"]
                .map((answer, value) => `
                    <label class="form-check">
                        <input class="form-check-input"
                        type="radio" name="q${i}" value="${value}">
                        ${answer}
                    </label>
                `).join("")}
        </div>
    `).join("");
}

if ($("quiz")) {
    $("quiz").addEventListener("submit", event => {
        event.preventDefault();

        const answers = questions.map((q, i) =>
            document.querySelector(`input[name="q${i}"]:checked`)
        );

        if (answers.some(answer => !answer)) {
            alert("Please answer all questions!");
            return;
        }

        const score = answers.reduce(
            (total, answer) => total + Number(answer.value), 0
        );

        let result;

        if (score <= 10) {
            result = "Low Digital Dependency";
        } else if (score <= 25) {
            result = "Moderate Digital Dependency";
        } else {
            result = "High Digital Dependency";
        }

        saveData("quiz", { score, result });

        if ($("result")) {
            $("result").classList.remove("d-none");
            $("result").innerHTML = `
                <h3>✨ Your Assessment Result</h3>
                <h2>${result}</h2>
                <p>Your score: ${score} / 30</p>
                <p>Build healthy screen-time habits one step at a time.</p>
            `;
        }
    });
}

// Screen Time Tracker
if ($("timeForm")) {
    $("timeForm").addEventListener("submit", event => {
        event.preventDefault();

        const hours = Number($("hours").value);
        const date = $("date").value;

        if (!date || !Number.isFinite(hours) ||
            hours < 0 || hours > 24) {
            alert("Enter valid screen time (0–24 hours).");
            return;
        }

        const times = getData("time", {});
        times[date] = hours;

        saveData("time", times);

        alert("Screen time saved successfully!");
        location.reload();
    });
}

// Weekly screen time chart
if ($("chart") && window.Chart) {
    const times = getData("time", {});
    const labels = [];
    const values = [];

    for (let i = 6; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);

        const key = [
            date.getFullYear(),
            String(date.getMonth() + 1).padStart(2, "0"),
            String(date.getDate()).padStart(2, "0")
        ].join("-");

        labels.push(date.toLocaleDateString("en", {
            weekday: "short"
        }));

        values.push(times[key] ?? 0);
    }

    new Chart($("chart"), {
        type: "bar",
        data: {
            labels,
            datasets: [{
                label: "Screen Time (Hours)",
                data: values,
                backgroundColor: [
                    "#B8A1E3", "#E8B5D0", "#A8C5E8",
                    "#B8DCCB", "#E9C5A9", "#C5B8E8",
                    "#A9C9D9"
                ],
                borderRadius: 12
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: { display: true }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 24
                }
            }
        }
    });
}

// Focus Timer
let timer;
let remaining = 25 * 60;
let running = false;

function displayTimer() {
    if ($("timer")) {
        const min = Math.floor(remaining / 60);
        const sec = remaining % 60;

        $("timer").textContent =
            `${String(min).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
    }
}

function startTimer() {
    if (running || remaining <= 0) return;

    running = true;

    timer = setInterval(() => {
        remaining--;
        displayTimer();

        if (remaining <= 0) {
            clearInterval(timer);
            running = false;
            alert("🎉 Focus session completed! Take a break.");
        }
    }, 1000);
}

function pauseTimer() {
    clearInterval(timer);
    running = false;
}

function resetTimer() {
    clearInterval(timer);
    running = false;
    remaining = 25 * 60;
    displayTimer();
}

if ($("start")) $("start").addEventListener("click", startTimer);
if ($("pause")) $("pause").addEventListener("click", pauseTimer);
if ($("reset")) $("reset").addEventListener("click", resetTimer);

document.querySelectorAll(".mode").forEach(button => {
    button.addEventListener("click", () => {
        pauseTimer();
        remaining = Number(button.dataset.min || 25) * 60;
        displayTimer();
    });
});

displayTimer();

// Daily Habit Tracker
const habitList = [
    "📵 No phone during meals",
    "📚 Read a book",
    "🌳 Spend time outdoors",
    "😴 Avoid screens before sleep",
    "🎯 Study without distractions"
];

if ($("habits")) {
    const today = new Date().toISOString().slice(0, 10);
    let completed = getData("habits_" + today, []);

    function displayHabits() {
        $("habits").innerHTML = habitList.map((habit, i) => `
            <label class="list-group-item">
                <input type="checkbox" class="form-check-input me-2"
                data-index="${i}"
                ${completed.includes(i) ? "checked" : ""}>
                ${habit}
            </label>
        `).join("");

        const progress = completed.length / habitList.length * 100;

        if ($("habitBar")) {
            $("habitBar").style.width = progress + "%";
        }
    }

    $("habits").addEventListener("change", event => {
        const index = Number(event.target.dataset.index);

        if (event.target.checked) {
            if (!completed.includes(index)) completed.push(index);
        } else {
            completed = completed.filter(i => i !== index);
        }

        saveData("habits_" + today, completed);
        displayHabits();
    });

    displayHabits();
}

// Contact Form
if ($("contactForm")) {
    $("contactForm").addEventListener("submit", event => {
        event.preventDefault();

        if (!event.target.checkValidity()) {
            event.target.reportValidity();
            return;
        }

        if ($("sent")) {
            $("sent").textContent =
                "Thank you! Your feedback has been received.";
        }

        event.target.reset();
    });
}

// Reset all website data
if ($("wipe")) {
    $("wipe").addEventListener("click", () => {
        if (confirm("Are you sure you want to reset your saved data?")) {
            Object.keys(localStorage)
                .filter(key => key.startsWith("dd_"))
                .forEach(key => localStorage.removeItem(key));

            location.reload();
        }
    });
}

console.log("Digital Dependency Website Loaded Successfully!");
