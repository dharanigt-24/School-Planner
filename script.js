document.documentElement.classList.add("js");

const today = new Date();
const dateLabel = document.querySelector("#current-date");
const greeting = document.querySelector(".welcome-row h1");
const weekStrip = document.querySelector("#week-strip");
const taskDialog = document.querySelector("#task-dialog");
const taskForm = document.querySelector("#new-task-form");
const taskTitleInput = document.querySelector("#task-title");
const taskList = document.querySelector("#assignment-list");
const taskSearch = document.querySelector("#task-search");
const emptyState = document.querySelector("#empty-state");
const filterButtons = document.querySelectorAll(".filter-chip");
let activeFilter = "all";

dateLabel.textContent = new Intl.DateTimeFormat("en", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
}).format(today).toUpperCase();

const hour = today.getHours();
greeting.firstChild.textContent = `${hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening"}, Jordan `;

const monday = new Date(today);
monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
const shortWeekday = new Intl.DateTimeFormat("en", { weekday: "short" });
const monthDay = new Intl.DateTimeFormat("en", { month: "short", day: "numeric" });
weekStrip.setAttribute("aria-label", `Week of ${monthDay.format(monday)}`);
weekStrip.replaceChildren();

for (let index = 0; index < 7; index += 1) {
  const date = new Date(monday);
  date.setDate(monday.getDate() + index);
  const day = document.createElement("div");
  day.className = "week-day";
  if (date.toDateString() === today.toDateString()) {
    day.classList.add("selected");
    day.setAttribute("aria-current", "date");
  }
  if (index > 4) day.classList.add("weekend");

  const weekday = document.createElement("span");
  weekday.textContent = shortWeekday.format(date);
  const dayNumber = document.createElement("strong");
  dayNumber.textContent = String(date.getDate());
  day.append(weekday, dayNumber);
  if (date.toDateString() === today.toDateString()) {
    const marker = document.createElement("i");
    marker.setAttribute("aria-hidden", "true");
    day.append(marker);
  }
  weekStrip.append(day);
}

document.querySelector("#open-task-dialog").addEventListener("click", () => {
  taskDialog.showModal();
  taskTitleInput.focus();
});

taskDialog.addEventListener("click", (event) => {
  if (event.target === taskDialog) taskDialog.close();
});

document.querySelector("#task-due").min = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, "0"),
  String(today.getDate()).padStart(2, "0"),
].join("-");

function updateAssignmentVisibility() {
  const query = taskSearch.value.trim().toLowerCase();
  let visibleCount = 0;

  taskList.querySelectorAll(".assignment-item").forEach((item) => {
    const matchesText = item.textContent.toLowerCase().includes(query);
    const matchesFilter = activeFilter === "all"
      || (item.dataset.due === "soon" && !item.classList.contains("completed"));
    const visible = matchesText && matchesFilter;
    item.hidden = !visible;
    if (visible) visibleCount += 1;
  });

  emptyState.hidden = visibleCount > 0;
  emptyState.textContent = query
    ? "No assignments match your search."
    : "No assignments match this filter.";
}

taskList.addEventListener("click", (event) => {
  const checkButton = event.target.closest(".task-check");
  if (!checkButton) return;

  const isComplete = checkButton.getAttribute("aria-pressed") !== "true";
  checkButton.setAttribute("aria-pressed", String(isComplete));
  checkButton.closest(".assignment-item").classList.toggle("completed", isComplete);
  updateAssignmentCounts();
  updateAssignmentVisibility();
});

taskSearch.addEventListener("input", updateAssignmentVisibility);

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach((filterButton) => {
      filterButton.classList.toggle("active", filterButton === button);
    });
    updateAssignmentVisibility();
  });
});

document.querySelector("#show-all-tasks").addEventListener("click", () => {
  taskSearch.value = "";
  activeFilter = "all";
  filterButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.filter === "all");
  });
  updateAssignmentVisibility();
  taskList.scrollIntoView({ behavior: "smooth", block: "nearest" });
});

document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    taskSearch.focus();
  }
});

function getDueDetails(value) {
  if (!value) return { label: "No due date", category: "later", className: "" };

  const [year, month, day] = value.split("-").map(Number);
  const dueDate = new Date(year, month - 1, day);
  const daysUntilDue = Math.round((dueDate - new Date(today.getFullYear(), today.getMonth(), today.getDate())) / 86400000);
  const label = daysUntilDue === 0
    ? "Today"
    : daysUntilDue === 1
      ? "Tomorrow"
      : new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(dueDate);

  return {
    label,
    category: daysUntilDue >= 0 && daysUntilDue <= 1 ? "soon" : "later",
    className: daysUntilDue === 0 ? "due-today" : daysUntilDue === 1 ? "due-tomorrow" : "",
  };
}

function updateAssignmentCounts() {
  const items = [...taskList.querySelectorAll(".assignment-item")];
  const pendingItems = items.filter((item) => !item.classList.contains("completed"));
  const dueSoonCount = pendingItems.filter((item) => item.dataset.due === "soon").length;
  document.querySelector("#pending-assignment-count").textContent = String(pendingItems.length);
  document.querySelector("#nav-assignment-count").textContent = String(pendingItems.length);
  document.querySelector("#due-soon-summary").textContent = `${dueSoonCount} due soon`;
  [...filterButtons].find((button) => button.dataset.filter === "all").querySelector("span").textContent = String(pendingItems.length);
  [...filterButtons].find((button) => button.dataset.filter === "soon").querySelector("span").textContent = String(dueSoonCount);
}

taskList.querySelectorAll(".assignment-item").forEach((item, index) => {
  const dueDate = new Date(today);
  dueDate.setDate(today.getDate() + [0, 1, 5][index]);
  const dueValue = [
    dueDate.getFullYear(),
    String(dueDate.getMonth() + 1).padStart(2, "0"),
    String(dueDate.getDate()).padStart(2, "0"),
  ].join("-");
  const due = getDueDetails(dueValue);
  const label = item.querySelector(".due-date");
  item.dataset.due = due.category;
  label.className = `due-date ${due.className}`.trim();
  label.textContent = due.label;
});

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!taskForm.reportValidity()) return;

  const formData = new FormData(taskForm);
  const title = String(formData.get("title")).trim();
  const subject = String(formData.get("subject")).trim() || "General";
  const due = getDueDetails(String(formData.get("due")));
  const item = document.createElement("article");
  item.className = "assignment-item";
  item.dataset.due = due.category;

  const checkButton = document.createElement("button");
  checkButton.className = "task-check";
  checkButton.type = "button";
  checkButton.setAttribute("aria-label", `Mark ${title} complete`);
  checkButton.setAttribute("aria-pressed", "false");

  const copy = document.createElement("div");
  copy.className = "assignment-copy";
  const taskName = document.createElement("strong");
  taskName.textContent = title;
  const taskDetails = document.createElement("span");
  const subjectDot = document.createElement("i");
  subjectDot.className = "assignment-dot dot-purple";
  subjectDot.setAttribute("aria-hidden", "true");
  taskDetails.append(subjectDot, document.createTextNode(subject));
  copy.append(taskName, taskDetails);

  const dueDate = document.createElement("span");
  dueDate.className = `due-date ${due.className}`.trim();
  dueDate.textContent = due.label;

  item.append(checkButton, copy, dueDate);
  taskList.prepend(item);
  taskForm.reset();
  taskDialog.close();
  updateAssignmentCounts();
  updateAssignmentVisibility();
});

updateAssignmentCounts();
updateAssignmentVisibility();
