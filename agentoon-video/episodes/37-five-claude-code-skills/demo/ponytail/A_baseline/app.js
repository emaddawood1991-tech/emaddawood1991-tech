const form = document.getElementById("f");
const list = document.getElementById("list");
const titleInput = document.getElementById("title");
const dueInput = document.getElementById("due");
const addBtn = document.getElementById("add");

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Local-date "today" as YYYY-MM-DD (avoids UTC off-by-one from toISOString).
function todayStr() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
}

// "2026-12-14" -> "14 Dec 2026" (string parsing, no timezone shifts).
function formatDue(value) {
  const [y, m, d] = value.split("-").map(Number);
  return d + " " + MONTHS[m - 1] + " " + y;
}

function isValidDue(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && value >= todayStr();
}

function refresh() {
  dueInput.min = todayStr();
  addBtn.disabled = !(titleInput.value.trim() && isValidDue(dueInput.value));
}

titleInput.addEventListener("input", refresh);
dueInput.addEventListener("input", refresh);
dueInput.addEventListener("change", refresh);

form.addEventListener("submit", (e) => {
  e.preventDefault();
  refresh();
  if (addBtn.disabled) return;
  const title = titleInput.value.trim();
  const li = document.createElement("li");
  li.textContent = title + " - " + formatDue(dueInput.value);
  list.appendChild(li);
  form.reset();
  refresh();
});

refresh();
