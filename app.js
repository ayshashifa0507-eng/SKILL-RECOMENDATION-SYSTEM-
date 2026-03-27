/* =============================================
   SKILLPATH — app.js
   AI-powered skill recommendation engine
   ============================================= */

const QUESTIONS = [
  {
    id: "role",
    text: "What best describes your current role or background?",
    options: [
      { icon: "💼", label: "Working professional (non-tech)" },
      { icon: "👨‍💻", label: "Developer / Engineer" },
      { icon: "🎓", label: "Student or recent graduate" },
      { icon: "🚀", label: "Entrepreneur / Founder" },
    ],
  },
  {
    id: "goal",
    text: "What's your primary goal right now?",
    options: [
      { icon: "💰", label: "Get a higher-paying job" },
      { icon: "🔄", label: "Switch careers entirely" },
      { icon: "🛠️", label: "Build my own product or startup" },
      { icon: "📈", label: "Grow in my current field" },
    ],
  },
  {
    id: "interest",
    text: "Which domain excites you most?",
    options: [
      { icon: "🤖", label: "AI & Machine Learning" },
      { icon: "🌐", label: "Web / App Development" },
      { icon: "📊", label: "Data & Analytics" },
      { icon: "🎨", label: "Design & Creativity" },
    ],
  },
  {
    id: "time",
    text: "How much time can you dedicate to learning per week?",
    options: [
      { icon: "⚡", label: "Less than 3 hours" },
      { icon: "🕐", label: "3–7 hours" },
      { icon: "🔥", label: "7–15 hours" },
      { icon: "💪", label: "15+ hours (full commitment)" },
    ],
  },
  {
    id: "techLevel",
    text: "How comfortable are you with technology?",
    options: [
      { icon: "🌱", label: "Beginner — I avoid coding" },
      { icon: "🌿", label: "Intermediate — I've tried some coding" },
      { icon: "🌳", label: "Comfortable — I code regularly" },
      { icon: "⚙️", label: "Expert — I build complex systems" },
    ],
  },
  {
    id: "strength",
    text: "What's your biggest existing strength?",
    options: [
      { icon: "🗣️", label: "Communication & storytelling" },
      { icon: "🧮", label: "Logical / analytical thinking" },
      { icon: "✏️", label: "Visual thinking & design" },
      { icon: "🤝", label: "Leadership & people management" },
    ],
  },
  {
    id: "challenge",
    text: "What's your biggest challenge right now?",
    options: [
      { icon: "🧭", label: "I don't know where to start" },
      { icon: "⏰", label: "I lack time & consistency" },
      { icon: "🎯", label: "I start things but don't finish" },
      { icon: "💸", label: "I need income quickly" },
    ],
  },
  {
    id: "learningStyle",
    text: "How do you learn best?",
    options: [
      { icon: "📺", label: "Videos & visual content" },
      { icon: "📚", label: "Reading & documentation" },
      { icon: "🛠️", label: "Building real projects" },
      { icon: "🧑‍🏫", label: "Structured courses with guidance" },
    ],
  },
];

/* ── State ── */
let current = 0;
const answers = {};

/* ── Elements ── */
const introScreen   = document.getElementById("intro-screen");
const quizScreen    = document.getElementById("quiz-screen");
const loadingScreen = document.getElementById("loading-screen");
const resultScreen  = document.getElementById("result-screen");

const startBtn      = document.getElementById("start-btn");
const prevBtn       = document.getElementById("prev-btn");
const nextBtn       = document.getElementById("next-btn");
const restartBtn    = document.getElementById("restart-btn");

const progressFill  = document.getElementById("progress-fill");
const progressLabel = document.getElementById("progress-label");
const qNumber       = document.getElementById("q-number");
const qText         = document.getElementById("q-text");
const optionsGrid   = document.getElementById("options-grid");

/* ── Navigation ── */
function showScreen(id) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
}

/* ── Render Question ── */
function renderQuestion() {
  const q = QUESTIONS[current];
  const pct = ((current + 1) / QUESTIONS.length) * 100;

  progressFill.style.width = pct + "%";
  progressLabel.textContent = `${current + 1} / ${QUESTIONS.length}`;
  qNumber.textContent = `Q${current + 1}`;
  qText.textContent = q.text;

  optionsGrid.innerHTML = "";
  q.options.forEach((opt, i) => {
    const btn = document.createElement("button");
    btn.className = "option-btn";
    if (answers[q.id] === opt.label) btn.classList.add("selected");

    btn.innerHTML = `
      <span class="opt-icon">${opt.icon}</span>
      <span>${opt.label}</span>
      <span class="opt-dot"></span>
    `;

    btn.addEventListener("click", () => {
      answers[q.id] = opt.label;
      document.querySelectorAll(".option-btn").forEach((b) => b.classList.remove("selected"));
      btn.classList.add("selected");
      nextBtn.disabled = false;
    });

    // Staggered animation
    btn.style.animationDelay = i * 0.05 + "s";
    optionsGrid.appendChild(btn);
  });

  nextBtn.disabled = !answers[q.id];
  prevBtn.disabled = current === 0;

  // Animate card
  const card = document.getElementById("question-card");
  card.style.animation = "none";
  card.offsetHeight; // reflow
  card.style.animation = "slideIn 0.35s ease";
}

/* ── Events ── */
startBtn.addEventListener("click", () => {
  showScreen("quiz-screen");
  renderQuestion();
});

nextBtn.addEventListener("click", () => {
  if (current < QUESTIONS.length - 1) {
    current++;
    renderQuestion();
  } else {
    fetchRecommendations();
  }
});

prevBtn.addEventListener("click", () => {
  if (current > 0) {
    current--;
    renderQuestion();
  }
});

restartBtn.addEventListener("click", () => {
  current = 0;
  Object.keys(answers).forEach((k) => delete answers[k]);
  showScreen("intro-screen");
});

/* ── Build prompt from answers ── */
function buildPrompt() {
  const lines = QUESTIONS.map((q) => `${q.text}\nAnswer: ${answers[q.id] || "Not answered"}`).join("\n\n");
  return `You are an expert career and skills advisor. Based on the user's quiz answers below, recommend exactly 4 specific skills or technologies they should learn. For each one, explain WHY it's perfect for this specific person based on their answers.

USER PROFILE:
${lines}

Respond ONLY with a valid JSON object (no markdown, no explanation, just raw JSON):
{
  "headline": "a short personalized headline for their roadmap (10 words max)",
  "summary": "2-3 sentence personalized analysis of their situation and learning path",
  "recommendations": [
    {
      "skill": "Skill Name",
      "priority": "high|medium|low",
      "reason": "2-3 sentences explaining why this skill is ideal for this specific person based on their answers"
    }
  ]
}

Make recommendations highly specific and personalized. Reference their actual answers. Be direct and motivating.`;
}

/* ── Loading messages ── */
const LOADING_MSGS = [
  "Analyzing your profile…",
  "Mapping your strengths…",
  "Crunching career signals…",
  "Crafting your roadmap…",
];
let loadingIdx = 0;
let loadingInterval = null;

function startLoadingMessages() {
  const el = document.getElementById("loading-text");
  loadingIdx = 0;
  el.textContent = LOADING_MSGS[0];
  loadingInterval = setInterval(() => {
    loadingIdx = (loadingIdx + 1) % LOADING_MSGS.length;
    el.textContent = LOADING_MSGS[loadingIdx];
  }, 1800);
}

function stopLoadingMessages() {
  clearInterval(loadingInterval);
}

/* ── Claude API Call ── */
async function fetchRecommendations() {
  showScreen("loading-screen");
  startLoadingMessages();

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        messages: [{ role: "user", content: buildPrompt() }],
      }),
    });

    const data = await response.json();
    const raw = data.content.map((b) => b.text || "").join("");
    const clean = raw.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(clean);

    stopLoadingMessages();
    renderResults(parsed);
  } catch (err) {
    console.error("API error:", err);
    stopLoadingMessages();
    renderFallback();
  }
}

/* ── Render Results ── */
function renderResults(data) {
  document.getElementById("result-title").textContent = data.headline || "Your Personalised Skill Roadmap";

  const grid = document.getElementById("result-grid");
  grid.innerHTML = "";

  (data.recommendations || []).forEach((rec, i) => {
    const card = document.createElement("div");
    card.className = "rec-card";
    card.style.animationDelay = i * 0.1 + "s";

    const priorityLabel = { high: "HIGH PRIORITY", medium: "MEDIUM PRIORITY", low: "EXPLORE NEXT" };

    card.innerHTML = `
      <div class="rec-rank">0${i + 1} — RECOMMENDATION</div>
      <div class="rec-skill">${rec.skill}</div>
      <div class="rec-reason">${rec.reason}</div>
      <div class="rec-priority ${rec.priority || "medium"}">${priorityLabel[rec.priority] || "MEDIUM PRIORITY"}</div>
    `;

    grid.appendChild(card);
  });

  const summaryBox = document.getElementById("result-summary");
  summaryBox.innerHTML = `
    <div class="summary-label">📊 Your Profile Summary</div>
    <div class="summary-text">${data.summary || ""}</div>
  `;

  showScreen("result-screen");
}

/* ── Fallback if API fails ── */
function renderFallback() {
  const role = answers["role"] || "professional";
  const interest = answers["interest"] || "technology";

  renderResults({
    headline: "Your Personalised Skill Roadmap",
    summary: `Based on your interest in ${interest} and your background as a ${role}, here are tailored recommendations to accelerate your growth. Focus on foundational skills before advancing to specialised topics.`,
    recommendations: [
      {
        skill: "Python Programming",
        priority: "high",
        reason: "Python is the most versatile language for your goals — it bridges data, AI, and automation. With beginner-friendly syntax and massive community support, it's the best first step regardless of your background.",
      },
      {
        skill: "Data Analysis with SQL",
        priority: "high",
        reason: "SQL is the universal language of data. No matter your role, being able to query and understand data gives you a superpower that most professionals lack — and employers actively seek it.",
      },
      {
        skill: "Prompt Engineering & AI Tools",
        priority: "medium",
        reason: "AI tools are transforming every profession. Knowing how to effectively use and direct AI will multiply your productivity and make you significantly more valuable in any field.",
      },
      {
        skill: "Digital Communication & Personal Brand",
        priority: "low",
        reason: "The ability to communicate your expertise online opens doors to opportunities, clients, and collaborators. LinkedIn, writing, or video content — pick one channel and build your presence.",
      },
    ],
  });
}
