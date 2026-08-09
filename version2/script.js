/* =========================================================
   ABTalks — script.js
   Plain vanilla JS, no build step. Organized top to bottom:
   1. Mobile menu (every page)
   2. Toasts (every page)
   3. Day-track mini visual (landing + dashboard)
   4. Dashboard rendering + demo state switcher
   5. Day 12 page: checklist, proof inputs, Proof Score
   ========================================================= */

/* ---------- 1. MOBILE MENU ---------- */
document.addEventListener("DOMContentLoaded", () => {
  const menuBtn = document.getElementById("menuBtn");
  const mobileMenu = document.getElementById("mobileMenu");
  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener("click", () => {
      const open = mobileMenu.classList.toggle("open");
      menuBtn.classList.toggle("open", open);
      menuBtn.setAttribute("aria-expanded", String(open));
    });
    // Close menu after tapping a link (nicer on mobile)
    mobileMenu.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => {
        mobileMenu.classList.remove("open");
        menuBtn.classList.remove("open");
      })
    );
  }
});

/* ---------- 2. TOASTS ---------- */
function showToast(message, type) {
  const stack = document.getElementById("toastStack");
  if (!stack) return;
  const toast = document.createElement("div");
  toast.className = "toast" + (type ? " " + type : "");
  toast.innerHTML = `<span class="toast-dot"></span><span>${message}</span>`;
  stack.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transition = "opacity 0.25s ease";
    setTimeout(() => toast.remove(), 250);
  }, 2600);
}

/* ---------- 3. DAY TRACK VISUAL ----------
   Renders `total` little squares. `done` of them are filled,
   and the square at index `todayIndex` gets the "today" ring.
   Used on the landing page and the dashboard. */
function renderDayTrack(elId, total, done, todayIndex) {
  const el = document.getElementById(elId);
  if (!el) return;
  el.innerHTML = "";
  for (let i = 0; i < total; i++) {
    const cell = document.createElement("div");
    cell.className = "day-cell";
    if (i < done) cell.classList.add("done");
    if (i === todayIndex) cell.classList.add("today");
    el.appendChild(cell);
  }
}

/* ---------- 4. DASHBOARD ---------- */

// Three preset states so judges can preview every required edge case
// without needing separate accounts. Days are represented as an array
// where each entry is "done", "missed", or "pending" (future).
const DEMO_STATES = {
  onTrack: {
    label: "Aditi Sharma",
    totalDays: 60,
    today: 12,
    days: buildDays(60, { done: [1,2,3,4,5,7,8,9,10,11], missed: [6] }),
    percentile: 82,
    standing: "Top 20%",
  },
  missedDay: {
    label: "Aditi Sharma",
    totalDays: 60,
    today: 12,
    days: buildDays(60, { done: [1,2,3,4,5,7,8,9], missed: [6,10,11] }),
    percentile: 54,
    standing: "Middle of the pack",
  },
  newStudent: {
    label: "New Student",
    totalDays: 60,
    today: 1,
    days: buildDays(60, { done: [], missed: [] }),
    percentile: null,
    standing: "Not ranked yet",
  },
};

function buildDays(total, cfg) {
  const arr = new Array(total).fill("pending");
  (cfg.done || []).forEach((d) => (arr[d - 1] = "done"));
  (cfg.missed || []).forEach((d) => (arr[d - 1] = "missed"));
  return arr;
}

function computeStreak(days, today) {
  // Walk backward from the day before "today" and count consecutive "done" days.
  let streak = 0;
  for (let d = today - 1; d >= 1; d--) {
    if (days[d - 1] === "done") streak++;
    else break;
  }
  return streak;
}

function renderDashboard() {
  const saved = localStorage.getItem("abtalks_demo_state") || "onTrack";
  applyDemoState(saved);

  document.querySelectorAll(".demo-switch button").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.state === saved);
    btn.addEventListener("click", () => {
      document.querySelectorAll(".demo-switch button").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      localStorage.setItem("abtalks_demo_state", btn.dataset.state);
      applyDemoState(btn.dataset.state);
      showToast("Previewing: " + btn.textContent, "");
    });
  });
}

function applyDemoState(key) {
  const state = DEMO_STATES[key];
  const doneCount = state.days.filter((d) => d === "done").length;
  const missedCount = state.days.filter((d) => d === "missed").length;
  const pct = Math.round((doneCount / state.totalDays) * 100);
  const streak = computeStreak(state.days, state.today);
  const isFirstDay = doneCount === 0 && missedCount === 0;

  // --- Header ---
  setText("greetName", isFirstDay ? "Welcome, " + state.label : "Hey, " + state.label.split(" ")[0]);
  setText("greetSub", isFirstDay
    ? "Day 1 is waiting. Your first build takes about as long as this page load."
    : `Day ${state.today} of ${state.totalDays} · here's where things stand.`);

  // --- Streak ring ---
  const streakRing = document.getElementById("streakRing");
  streakRing.style.setProperty("--pct", Math.min(streak, 10) * 10);
  streakRing.style.setProperty("--ring-color", streak > 0 ? "var(--blue)" : "var(--surface-3)");
  setText("streakNum", streak);
  setText("streakLabel", streak > 0 ? streak + " days" : "No streak yet");
  setText("streakHint", streak > 0
    ? "Keep it going — one task a day is all it takes."
    : (missedCount > 0 ? "A day was missed. Today restarts the count." : "Complete today's task to start one."));

  // --- Progress ring ---
  const progressRing = document.getElementById("progressRing");
  progressRing.style.setProperty("--pct", pct);
  setText("progressPct", pct + "%");
  setText("progressLabel", `Day ${state.today} of ${state.totalDays}`);
  setText("progressHint", `${doneCount} shipped · ${missedCount} missed · ${state.totalDays - doneCount - missedCount} to go`);

  // --- Standing ring ---
  const standingRing = document.getElementById("standingRing");
  if (state.percentile === null) {
    standingRing.style.setProperty("--pct", 0);
    standingRing.style.setProperty("--ring-color", "var(--surface-3)");
    setText("standingNum", "—");
  } else {
    standingRing.style.setProperty("--pct", state.percentile);
    standingRing.style.setProperty("--ring-color", "var(--blue)");
    setText("standingNum", state.percentile + "%");
  }
  setText("standingLabel", state.standing);

  // --- Today's task card ---
  const taskPill = document.getElementById("taskPill");
  const taskTitle = document.getElementById("taskTitle");
  const taskDesc = document.getElementById("taskDesc");
  if (isFirstDay) {
    taskPill.textContent = "Day 1";
    taskPill.className = "pill new";
    taskTitle.textContent = "Build your first tiny project";
    taskDesc.textContent = "Every student starts here. Today's brief is short on purpose — the goal is momentum, not perfection.";
  } else {
    taskPill.textContent = "Day " + state.today;
    taskPill.className = "pill new";
    taskTitle.textContent = "Build a Weather Snapshot Widget";
    taskDesc.textContent = "Fetch and display current weather for one city. Full brief and proof submission are on the Day 12 page.";
  }

  // --- Overall completion + day track ---
  setText("overallText", `${doneCount} / ${state.totalDays} days`);
  document.getElementById("overallBar").style.width = pct + "%";
  renderDayTrack("dashDayTrack", Math.min(30, state.totalDays), doneCount, state.today - 1);

  // --- Achievements ---
  renderAchievements(doneCount, streak);

  // --- Recent activity / empty state ---
  renderActivity(state, isFirstDay);
}

function setText(id, value) {
  const el = document.getElementById(id);
  if (el) el.textContent = value;
}

function renderAchievements(doneCount, streak) {
  const grid = document.getElementById("badgeGrid");
  if (!grid) return;
  const badges = [
    { icon: "🚀", label: "First build", unlocked: doneCount >= 1 },
    { icon: "🔥", label: "5-day streak", unlocked: streak >= 5 },
    { icon: "🗓️", label: "10 days shipped", unlocked: doneCount >= 10 },
    { icon: "💻", label: "First commit", unlocked: doneCount >= 1 },
    { icon: "📣", label: "First LinkedIn post", unlocked: doneCount >= 1 },
    { icon: "🏁", label: "Halfway (30 days)", unlocked: doneCount >= 30 },
  ];
  grid.innerHTML = badges
    .map(
      (b) => `
    <div class="badge ${b.unlocked ? "" : "locked"}">
      <div class="badge-icon">${b.icon}</div>
      <span>${b.label}</span>
    </div>`
    )
    .join("");
}

function renderActivity(state, isFirstDay) {
  const list = document.getElementById("activityList");
  if (!list) return;

  if (isFirstDay) {
    list.innerHTML = `
      <div class="empty-state">
        <div class="icon">🌱</div>
        <h3>No activity yet</h3>
        <p>Once you complete Day 1, your commits and posts will show up here.</p>
        <a href="day12.html" class="btn btn-primary btn-sm">Start Day 1</a>
      </div>`;
    return;
  }

  // Build a short recent list walking backward from "today"
  const items = [];
  for (let d = state.today - 1; d >= 1 && items.length < 5; d--) {
    const status = state.days[d - 1];
    if (status === "done") {
      items.push({ ok: true, text: `Day ${d} completed — GitHub + LinkedIn proof submitted`, when: relativeDay(state.today - d) });
    } else if (status === "missed") {
      items.push({ ok: false, text: `Day ${d} missed — no proof submitted`, when: relativeDay(state.today - d) });
    }
  }

  if (items.length === 0) {
    list.innerHTML = `<div class="empty-state"><div class="icon">📭</div><h3>Nothing recent</h3><p>Your latest activity will land here once you submit proof for a day.</p></div>`;
    return;
  }

  list.innerHTML = items
    .map(
      (i) => `
    <div class="activity-item">
      <span class="activity-dot ${i.ok ? "done" : "missed"}"></span>
      <span class="text">${i.text}</span>
      <span class="when">${i.when}</span>
    </div>`
    )
    .join("");
}

function relativeDay(diff) {
  if (diff === 1) return "Yesterday";
  return diff + " days ago";
}

/* ---------- 5. DAY 12 PAGE ---------- */
function initDayPage() {
  const checklist = document.getElementById("checklist");
  const githubInput = document.getElementById("githubUrl");
  const linkedinInput = document.getElementById("linkedinUrl");
  const markBtn = document.getElementById("markCompleteBtn");
  const saveBtn = document.getElementById("saveDraftBtn");
  const statusPill = document.getElementById("statusPill");

  // Load any saved draft for Day 12
  const checks = JSON.parse(localStorage.getItem("abtalks_day12_checklist") || "{}");
  const savedGithub = localStorage.getItem("abtalks_day12_github") || "";
  const savedLinkedin = localStorage.getItem("abtalks_day12_linkedin") || "";
  const savedStatus = localStorage.getItem("abtalks_day12_status") || "not_started";

  checklist.querySelectorAll(".check-item").forEach((item) => {
    const id = item.dataset.id;
    const input = item.querySelector("input");
    if (checks[id]) {
      input.checked = true;
      item.classList.add("checked");
    }
    item.addEventListener("click", (e) => {
      // Let the native checkbox toggle happen, then sync state
      setTimeout(() => {
        item.classList.toggle("checked", input.checked);
        checks[id] = input.checked;
        localStorage.setItem("abtalks_day12_checklist", JSON.stringify(checks));
        updateProofScore();
      }, 0);
    });
  });

  githubInput.value = savedGithub;
  linkedinInput.value = savedLinkedin;
  validateUrlField("githubField", githubInput, "github.com");
  validateUrlField("linkedinField", linkedinInput, "linkedin.com");

  githubInput.addEventListener("input", () => {
    validateUrlField("githubField", githubInput, "github.com");
    updateProofScore();
  });
  linkedinInput.addEventListener("input", () => {
    validateUrlField("linkedinField", linkedinInput, "linkedin.com");
    updateProofScore();
  });

  saveBtn.addEventListener("click", () => {
    localStorage.setItem("abtalks_day12_github", githubInput.value.trim());
    localStorage.setItem("abtalks_day12_linkedin", linkedinInput.value.trim());
    if (savedStatusIsNotStarted()) setStatus("pending");
    showToast("Draft saved. Come back and finish anytime.", "");
  });

  markBtn.addEventListener("click", () => {
    const allChecked = [...checklist.querySelectorAll("input")].every((i) => i.checked);
    const hasGithub = isValidUrl(githubInput.value, "github.com");
    const hasLinkedin = isValidUrl(linkedinInput.value, "linkedin.com");

    localStorage.setItem("abtalks_day12_github", githubInput.value.trim());
    localStorage.setItem("abtalks_day12_linkedin", linkedinInput.value.trim());

    if (!allChecked) {
      showToast("Finish the checklist before marking today complete.", "warning");
      return;
    }
    if (!hasGithub || !hasLinkedin) {
      showToast("Add both a GitHub and LinkedIn link to submit proof.", "warning");
      return;
    }
    setStatus("submitted");
    showToast("Day 12 complete. Proof submitted!", "success");
  });

  function savedStatusIsNotStarted() {
    return localStorage.getItem("abtalks_day12_status") === "not_started" || !localStorage.getItem("abtalks_day12_status");
  }

  function setStatus(status) {
    localStorage.setItem("abtalks_day12_status", status);
    renderStatus(status);
  }

  function renderStatus(status) {
    const map = {
      not_started: { text: "Not started", cls: "not-started" },
      pending: { text: "Draft saved", cls: "pending" },
      submitted: { text: "Submitted ✓", cls: "submitted" },
    };
    const s = map[status] || map.not_started;
    statusPill.textContent = s.text;
    statusPill.className = "pill " + s.cls;
  }

  renderStatus(savedStatus);
  updateProofScore();

  function updateProofScore() {
    const totalChecks = checklist.querySelectorAll("input").length;
    const checkedCount = [...checklist.querySelectorAll("input")].filter((i) => i.checked).length;
    const taskScore = Math.round((checkedCount / totalChecks) * 25);

    const githubOk = isValidUrl(githubInput.value, "github.com");
    const linkedinOk = isValidUrl(linkedinInput.value, "linkedin.com");
    const githubScore = githubOk ? 40 : 0;
    const linkedinScore = linkedinOk ? 35 : 0;

    const total = taskScore + githubScore + linkedinScore;

    animateRing("proofRing", total);
    setText("proofScoreNum", total);
    setText("valTask", `${taskScore}/25`);
    setText("valGithub", `${githubScore}/40`);
    setText("valLinkedin", `${linkedinScore}/35`);
    document.getElementById("barTask").style.width = (taskScore / 25) * 100 + "%";
    document.getElementById("barGithub").style.width = (githubScore / 40) * 100 + "%";
    document.getElementById("barLinkedin").style.width = (linkedinScore / 35) * 100 + "%";

    let desc = "Add your links and finish the checklist to build your score.";
    let color = "var(--surface-3)";
    if (total >= 90) { desc = "Strong proof — this is what a great day looks like."; color = "var(--success)"; }
    else if (total >= 60) { desc = "Solid proof. One more piece would make it airtight."; color = "var(--blue)"; }
    else if (total > 0) { desc = "Partial proof so far — keep going."; color = "var(--warning)"; }
    setText("proofScoreDesc", desc);
    document.getElementById("proofRing").style.setProperty("--ring-color", color);
  }
}

function animateRing(id, pct) {
  const ring = document.getElementById(id);
  if (ring) ring.style.setProperty("--pct", pct);
}

function validateUrlField(fieldId, input, mustInclude) {
  const field = document.getElementById(fieldId);
  const ok = isValidUrl(input.value, mustInclude);
  field.classList.toggle("valid", ok);
}

function isValidUrl(value, mustInclude) {
  const v = value.trim();
  if (!v) return false;
  try {
    const url = new URL(v);
    return url.hostname.includes(mustInclude);
  } catch {
    return false;
  }
}
