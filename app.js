const fallbackData = {
  currentDate: "2026-06-20",
  days: [
    {
      date: "2026-06-20",
      questions: [
        {
          id: "forecasting",
          category: "Forecasting Question",
          context: "A widely used AI agent platform announces a major reliability improvement, and several competitors claim similar results within days.",
          question: "What outcome is most likely over the next six months: broad enterprise adoption, cautious pilots, or public disappointment?",
          assumptions: ["Benchmark gains translate to production reliability.", "Procurement teams can evaluate agent risk quickly.", "Competitors' claims are comparable rather than cosmetic."],
          evidence: ["Independent failure-rate audits across real workflows.", "Enterprise renewal or expansion data.", "A notable security, legal, or cost incident."]
        },
        {
          id: "investment-opportunity",
          category: "Investment & Opportunity Recognition Question",
          context: "A small company sells workflow tools to regulated industries and quietly adds AI review features that reduce manual checking time.",
          question: "Is this a durable opportunity, a feature gap that larger platforms will close, or a temporary efficiency story?",
          assumptions: ["Domain trust matters more than model capability alone.", "Customers will pay for reduced review burden.", "Large platforms will not bundle the same workflow fast enough."],
          evidence: ["Retention and expansion among compliance-heavy customers.", "Proof that review quality improves, not only speed.", "Platform vendors shipping native substitutes."]
        },
        {
          id: "systems-thinking",
          category: "Systems Thinking Question",
          context: "A city deploys AI-assisted traffic routing that optimizes average commute time but changes congestion patterns around schools and hospitals.",
          question: "Where are the second-order effects most likely to appear, and who bears the hidden cost?",
          assumptions: ["Average commute time is the right success metric.", "Drivers follow routing recommendations consistently.", "Local congestion can be redistributed without creating inequity."],
          evidence: ["Neighborhood-level delay, safety, and emergency access data.", "Opt-out behavior from drivers and residents.", "Before-and-after impact by time of day."]
        },
        {
          id: "human-ethics",
          category: "Human Understanding / Ethics / Empathy Question",
          context: "A manager uses AI summaries to assess employee performance across meetings, messages, and tickets.",
          question: "What would a fair review process require before these summaries influence compensation or promotion?",
          assumptions: ["The summaries capture contribution rather than visibility.", "Employees understand what is being evaluated.", "The system can handle context, conflict, and invisible work."],
          evidence: ["Employee access to source evidence and appeal paths.", "Bias testing by role, language, seniority, and work style.", "Cases where human review changes the AI summary."]
        },
        {
          id: "life-strategy",
          category: "Life Strategy Question",
          context: "A professional can either deepen one rare skill or build a broader AI-assisted workflow that makes several common skills faster.",
          question: "Which path creates more resilience over the next three years, and what would make you reverse the choice?",
          assumptions: ["Rare skill depth remains scarce and valued.", "AI workflow breadth compounds faster than specialization.", "Personal energy and identity fit the chosen path."],
          evidence: ["Market signals for the rare skill.", "Measured output gains from the workflow approach.", "Feedback from people already operating at the desired level."]
        }
      ]
    },
    {
      date: "2026-06-19",
      questions: [
        {
          id: "forecasting",
          category: "Forecasting Question",
          context: "A new regulation requires clear disclosure when customers interact with AI agents.",
          question: "Will disclosure increase trust, reduce engagement, or become a neutral compliance detail?",
          assumptions: ["Users notice and understand disclosure.", "Disclosure changes perceived risk.", "Companies implement it consistently."],
          evidence: ["A/B tests on completion and satisfaction.", "Complaint rates before and after disclosure.", "Enforcement actions or public failures."]
        },
        {
          id: "investment-opportunity",
          category: "Investment & Opportunity Recognition Question",
          context: "A hardware startup claims its edge device can run useful local AI models at far lower energy cost.",
          question: "What would separate a real infrastructure shift from a niche hardware story?",
          assumptions: ["Local inference demand grows quickly.", "Energy savings outweigh integration friction.", "Cloud providers cannot match the economics."],
          evidence: ["Pilot deployments beyond enthusiasts.", "Total cost comparisons including operations.", "Developer tooling and model support."]
        }
      ]
    }
  ]
};

const storagePrefix = "judgmentMaker.answers.";
let questionData = fallbackData;
let activeDay = fallbackData.days[0];

const questionList = document.querySelector("#questionList");
const template = document.querySelector("#questionTemplate");
const activeDate = document.querySelector("#activeDate");
const completionCount = document.querySelector("#completionCount");
const archiveSelect = document.querySelector("#archiveSelect");
const archiveList = document.querySelector("#archiveList");
const clearToday = document.querySelector("#clearToday");

init();

async function init() {
  try {
    const response = await fetch("data/questions.json", { cache: "no-store" });
    if (response.ok) {
      questionData = await response.json();
    }
  } catch {
    questionData = fallbackData;
  }

  activeDay = questionData.days.find((day) => day.date === questionData.currentDate) || questionData.days[0];
  renderToday();
  renderArchiveControls();
}

function renderToday() {
  questionList.innerHTML = "";
  activeDate.textContent = formatDate(activeDay.date);

  activeDay.questions.forEach((item) => {
    const card = template.content.firstElementChild.cloneNode(true);
    const answer = loadAnswer(activeDay.date, item.id);

    card.dataset.id = item.id;
    card.querySelector(".category").textContent = item.category;
    card.querySelector("h3").textContent = item.question;
    card.querySelector(".context").textContent = item.context;
    fillList(card.querySelector(".assumptions"), item.assumptions);
    fillList(card.querySelector(".evidence"), item.evidence);

    const textarea = card.querySelector("textarea");
    textarea.value = answer.text || "";
    textarea.addEventListener("input", () => saveCard(card));

    card.querySelectorAll("[data-score]").forEach((input) => {
      input.value = answer.scores?.[input.dataset.score] ?? "";
      input.addEventListener("input", () => saveCard(card));
    });

    updateSavedState(card);
    questionList.append(card);
  });

  updateCompletion();
}

function fillList(list, values) {
  list.innerHTML = values.map((value) => `<li>${escapeHtml(value)}</li>`).join("");
}

function saveCard(card) {
  const id = card.dataset.id;
  const text = card.querySelector("textarea").value.trim();
  const scores = {};

  card.querySelectorAll("[data-score]").forEach((input) => {
    scores[input.dataset.score] = input.value;
  });

  localStorage.setItem(answerKey(activeDay.date, id), JSON.stringify({ text, scores, updatedAt: new Date().toISOString() }));
  updateSavedState(card);
  updateCompletion();
}

function loadAnswer(date, id) {
  try {
    return JSON.parse(localStorage.getItem(answerKey(date, id))) || {};
  } catch {
    return {};
  }
}

function answerKey(date, id) {
  return `${storagePrefix}${date}.${id}`;
}

function updateSavedState(card) {
  const hasText = card.querySelector("textarea").value.trim().length > 0;
  const hasScore = Array.from(card.querySelectorAll("[data-score]")).some((input) => input.value !== "");
  card.classList.toggle("is-saved", hasText || hasScore);
}

function updateCompletion() {
  const completed = Array.from(questionList.querySelectorAll(".question-card")).filter((card) => {
    return card.querySelector("textarea").value.trim().length > 0;
  }).length;
  completionCount.textContent = `${completed}/${activeDay.questions.length}`;
}

function renderArchiveControls() {
  const archiveDays = questionData.days.filter((day) => day.date !== activeDay.date);
  archiveSelect.innerHTML = archiveDays.map((day) => `<option value="${day.date}">${formatDate(day.date)}</option>`).join("");

  if (archiveDays.length === 0) {
    archiveSelect.hidden = true;
    archiveList.innerHTML = '<article class="archive-item"><p>No previous question sets yet.</p></article>';
    return;
  }

  archiveSelect.addEventListener("change", renderArchive);
  renderArchive();
}

function renderArchive() {
  const day = questionData.days.find((item) => item.date === archiveSelect.value);
  if (!day) return;

  archiveList.innerHTML = day.questions.map((item) => {
    const answer = loadAnswer(day.date, item.id);
    const answerText = answer.text ? escapeHtml(answer.text) : "No saved answer.";
    return `<article class="archive-item"><strong>${escapeHtml(item.category)}</strong><p>${escapeHtml(item.question)}</p><p>${answerText}</p></article>`;
  }).join("");
}

clearToday.addEventListener("click", () => {
  activeDay.questions.forEach((item) => localStorage.removeItem(answerKey(activeDay.date, item.id)));
  renderToday();
});

function formatDate(value) {
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date(`${value}T00:00:00`));
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
