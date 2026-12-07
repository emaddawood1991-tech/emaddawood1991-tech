const form = document.getElementById("f");
const list = document.getElementById("list");
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const title = document.getElementById("title").value.trim();
  if (!title) return;
  const li = document.createElement("li");
  li.textContent = title;
  list.appendChild(li);
  form.reset();
});
