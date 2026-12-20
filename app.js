const STORAGE_KEY = "daw_alhuda_user_v1";

const PRAYERS = [
  { id: "fajr", name: "الفجر", points: 25 },
  { id: "dhuhr", name: "الظهر", points: 15 },
  { id: "asr", name: "العصر", points: 20 },
  { id: "maghrib", name: "المغرب", points: 15 },
  { id: "isha", name: "العشاء", points: 20 }
];

function getTodayKey() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        name: parsed.name || "",
        totalPoints: Number(parsed.totalPoints) || 0,
        history: parsed.history || {},
        tasbih: parsed.tasbih || {}
      };
    }
  } catch (e) {}
  return { name: "", totalPoints: 0, history: {}, tasbih: {} };
}

function saveState(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function getLevelBadge(points) {
  if (points >= 500) return "نور الهدى";
  if (points >= 250) return "رفيق الفجر";
  if (points >= 100) return "مواظب";
  return "بداية طيبة";
}

function renderGreeting(state) {
  const el = document.getElementById("greeting-text");
  if (el) {
    el.textContent = state.name ? `أهلاً ${state.name} ✨` : "أهلاً بك في ضوء الهدى";
  }
  const badge = document.getElementById("level-badge");
  if (badge) {
    badge.textContent = `الرتبة: ${getLevelBadge(state.totalPoints)}`;
  }
}

function setupOnboarding(state) {
  const modal = document.getElementById("welcome-modal");
  const form = document.getElementById("welcome-form");
  const input = document.getElementById("user-name-input");
  const changeBtn = document.getElementById("change-name-btn");

  if (!modal || !form || !input) return;

  if (!state.name) {
    modal.classList.add("show");
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const clean = input.value.trim();
    if (!clean) return;
    state.name = clean;
    saveState(state);
    renderGreeting(state);
    modal.classList.remove("show");
    window.DawAnim?.toast(`أهلاً ${clean} ✨`);
  });

  if (changeBtn) {
    changeBtn.addEventListener("click", () => {
      input.value = state.name || "";
      modal.classList.add("show");
    });
  }
}

function renderPrayerTracker(state) {
  const grid = document.getElementById("prayer-grid");
  const totalPointsEl = document.getElementById("total-points");
  const todayCountEl = document.getElementById("today-count");
  const totalPrayersEl = document.getElementById("total-prayers");
  const resetTodayBtn = document.getElementById("reset-today-btn");

  if (!grid) return;

  const today = getTodayKey();
  if (!state.history[today]) state.history[today] = {};
  const todayLog = state.history[today];

  const todayDone = Object.values(todayLog).filter(Boolean).length;
  let allDone = 0;
  Object.values(state.history).forEach(day => {
    allDone += Object.values(day).filter(Boolean).length;
  });

  if (totalPointsEl) totalPointsEl.textContent = state.totalPoints;
  if (todayCountEl) todayCountEl.textContent = `${todayDone} / 5`;
  if (totalPrayersEl) totalPrayersEl.textContent = allDone;
  renderGreeting(state);

  grid.innerHTML = "";
  PRAYERS.forEach(p => {
    const isDone = Boolean(todayLog[p.id]);
    const card = document.createElement("div");
    card.className = `prayer-card ${isDone ? "done" : ""}`;
    card.innerHTML = `
      <h3>${p.name}</h3>
      <span class="pts">+${p.points} نقطة</span>
      <button class="btn ${isDone ? "done-btn" : ""}" data-id="${p.id}">
        ${isDone ? "تمت الصلاة ✓" : "سجّل صلاتي"}
      </button>
    `;
    card.querySelector("button").addEventListener("click", () => {
      if (todayLog[p.id]) {
        todayLog[p.id] = false;
        state.totalPoints = Math.max(0, state.totalPoints - p.points);
      } else {
        todayLog[p.id] = true;
        state.totalPoints += p.points;
        window.DawAnim?.toast(`+${p.points} نقطة لصلاة ${p.name}`);
      }
      saveState(state);
      renderPrayerTracker(state);
    });
    grid.appendChild(card);
  });

  if (resetTodayBtn && !resetTodayBtn.dataset.bound) {
    resetTodayBtn.dataset.bound = "1";
    resetTodayBtn.addEventListener("click", () => {
      state.history[today] = {};
      saveState(state);
      renderPrayerTracker(state);
      window.DawAnim?.toast("تم تصفير صلوات اليوم فقط");
    });
  }
}

function renderCategoryList(categoryKey) {
  const container = document.getElementById("items-container");
  if (!container || !window.DAW_DATA) return;
  const items = window.DAW_DATA[categoryKey] || [];
  container.innerHTML = items.map(item => `
    <article class="card reveal is-visible">
      <span class="tag">${item.tag}</span>
      <h3>${item.title}</h3>
      <p>${item.body}</p>
      <div class="source">${item.source}</div>
    </article>
  `).join("");
}

document.addEventListener("DOMContentLoaded", () => {
  const state = loadState();
  renderGreeting(state);
  setupOnboarding(state);
  renderPrayerTracker(state);

  const pageCat = document.body.dataset.category;
  if (pageCat) renderCategoryList(pageCat);
});
