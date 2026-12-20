const BOOKMARKS_KEY = "daw_alhuda_bookmarks_v1";

function loadBookmarks() {
  try {
    const raw = localStorage.getItem(BOOKMARKS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function saveBookmarks(items) {
  localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(items));
}

function toggleBookmark(item) {
  const list = loadBookmarks();
  const id = `${item.tag}::${item.title}`;
  const exists = list.some(x => x.id === id);

  let updated;
  if (exists) {
    updated = list.filter(x => x.id !== id);
    window.DawAnim?.toast("تمت الإزالة من المحفوظات");
  } else {
    updated = [{ id, ...item }, ...list];
    window.DawAnim?.toast("تم الحفظ في المحفوظات ✓");
  }
  saveBookmarks(updated);
  return !exists;
}

function renderBookmarksPage() {
  const container = document.getElementById("bookmarks-container");
  if (!container) return;

  const list = loadBookmarks();
  if (!list.length) {
    container.innerHTML = `<p style="color:var(--muted); text-align:center;">لا توجد عناصر محفوظة بعد. افتح أي قسم واضغط «حفظ».</p>`;
    return;
  }

  container.innerHTML = list.map(item => `
    <article class="card reveal is-visible">
      <span class="tag">${item.tag}</span>
      <h3>${item.title}</h3>
      <p>${item.body}</p>
      <div class="source">${item.source || ""}</div>
      <div class="card-actions">
        <button class="btn btn-outline btn-sm" data-remove="${item.id}">إزالة</button>
      </div>
    </article>
  `).join("");

  container.querySelectorAll("[data-remove]").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.remove;
      const next = loadBookmarks().filter(x => x.id !== id);
      saveBookmarks(next);
      window.DawAnim?.toast("تم الحذف من المحفوظات");
      renderBookmarksPage();
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  if (document.body.dataset.page === "bookmarks") {
    renderBookmarksPage();
  }
});
