const form = document.getElementById("f");
const list = document.getElementById("list");
const titleEl = document.getElementById("title");
const dueEl = document.getElementById("due");
const addBtn = document.getElementById("add");
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Local today as YYYY-MM-DD (toISOString would be UTC and can be off by a day).
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
// Format the YYYY-MM-DD string directly; new Date(str) would parse as UTC and shift the day.
const fmt = (s) => { const [y, m, d] = s.split("-"); return `${+d} ${MONTHS[m - 1]} ${y}`; };
// Typed dates bypass the min attribute, so check the value ourselves (ISO strings compare lexically).
const valid = () => titleEl.value.trim() !== "" && dueEl.value !== "" && dueEl.value >= today();
const update = () => {
  dueEl.min = today();
  addBtn.disabled = !valid();
};

form.addEventListener("input", update);
form.addEventListener("submit", (e) => {
  e.preventDefault();
  if (!valid()) return;
  const li = document.createElement("li");
  li.textContent = `${titleEl.value.trim()} - ${fmt(dueEl.value)}`;
  list.appendChild(li);
  form.reset();
  update(); // reset fires no input event
});
update();
