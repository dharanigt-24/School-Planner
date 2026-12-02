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
const taskStorageFeedback = document.querySelector("#task-storage-feedback");
const filterButtons = document.querySelectorAll(".filter-chip");
const taskStorageKey = "campus-dashboard-assignments-v1";
const initialAssignments = [
  { id: "sample-psychology-reflection", title: "Psychology reflection paper", subject: "Psychology", detail: "800 words", dueOffset: 0, color: "purple" },
  { id: "sample-calculus-problem-set", title: "Problem set 6: Integrals", subject: "Calculus II", detail: "12 questions", dueOffset: 1, color: "blue" },
  { id: "sample-ecosystem-field-notes", title: "Ecosystem field notes", subject: "Environmental Sci.", detail: "Lab report", dueOffset: 5, color: "green" },
];
let activeFilter = "all";
let assignments = [];
let taskIdSequence = 0;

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

function showTaskStorageFeedback(message, type = "error") {
  taskStorageFeedback.textContent = message;
  taskStorageFeedback.dataset.state = type;
  taskStorageFeedback.hidden = false;
}

function isValidAssignmentState(state) {
  const colors = ["purple", "blue", "green"];
  return state && state.version === 1 && Array.isArray(state.assignments)
    && state.assignments.every((assignment) => assignment
      && typeof assignment.id === "string" && assignment.id.length > 0 && assignment.id.length <= 80
      && typeof assignment.title === "string" && assignment.title.trim().length > 0 && assignment.title.length <= 70
      && typeof assignment.subject === "string" && assignment.subject.length <= 30
      && typeof assignment.detail === "string" && assignment.detail.length <= 80
      && (assignment.dueDate === "" || (typeof assignment.dueDate === "string"
        && /^\d{4}-\d{2}-\d{2}$/.test(assignment.dueDate)
        && !Number.isNaN(new Date(`${assignment.dueDate}T00:00:00Z`).getTime())
        && new Date(`${assignment.dueDate}T00:00:00Z`).toISOString().slice(0, 10) === assignment.dueDate))
      && typeof assignment.completed === "boolean" && colors.includes(assignment.color))
    && new Set(state.assignments.map((assignment) => assignment.id)).size === state.assignments.length;
}

function getLocalDateKey(date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function getDefaultAssignments() {
  return initialAssignments.map((assignment) => {
    const dueDate = new Date(today);
    dueDate.setDate(today.getDate() + assignment.dueOffset);
    return {
      id: assignment.id,
      title: assignment.title,
      subject: assignment.subject,
      detail: assignment.detail,
      dueDate: getLocalDateKey(dueDate),
      completed: false,
      color: assignment.color,
    };
  });
}

function loadAssignments() {
  let serialized;
  try {
    serialized = window.localStorage.getItem(taskStorageKey);
  } catch (error) {
    console.error("Could not read saved dashboard assignments.", error);
    assignments = getDefaultAssignments();
    showTaskStorageFeedback("Saved assignments could not be read. Sample assignments are shown; changes may not persist.");
    return;
  }
  if (serialized === null) {
    assignments = getDefaultAssignments();
    taskStorageFeedback.hidden = true;
    return;
  }

  let saved;
  try {
    saved = JSON.parse(serialized);
  } catch (error) {
    console.error("Saved dashboard assignments are not valid JSON.", error);
    assignments = getDefaultAssignments();
    showTaskStorageFeedback("Saved assignment data is invalid. Sample assignments are shown instead.");
    return;
  }
  if (!isValidAssignmentState(saved)) {
    console.error("Saved dashboard assignments did not match the expected format.");
    assignments = getDefaultAssignments();
    showTaskStorageFeedback("Saved assignment data has an unsupported format. Sample assignments are shown instead.");
    return;
  }
  assignments = saved.assignments;
  taskStorageFeedback.hidden = true;
}

function persistAssignments(nextAssignments) {
  try {
    window.localStorage.setItem(taskStorageKey, JSON.stringify({
      version: 1,
      assignments: nextAssignments,
    }));
  } catch (error) {
    console.error("Could not save dashboard assignments.", error);
    showTaskStorageFeedback("Assignment changes could not be saved. Check browser storage and try again.");
    return false;
  }
  taskStorageFeedback.hidden = true;
  return true;
}

function createAssignmentElement(assignment) {
  const due = getDueDetails(assignment.dueDate);
  const item = document.createElement("article");
  item.className = `assignment-item${assignment.completed ? " completed" : ""}`;
  item.dataset.id = assignment.id;
  item.dataset.due = due.category;

  const checkButton = document.createElement("button");
  checkButton.className = "task-check";
  checkButton.type = "button";
  checkButton.setAttribute("aria-label", `Mark ${assignment.title} ${assignment.completed ? "incomplete" : "complete"}`);
  checkButton.setAttribute("aria-pressed", String(assignment.completed));

  const copy = document.createElement("div");
  copy.className = "assignment-copy";
  const taskName = document.createElement("strong");
  taskName.textContent = assignment.title;
  const taskDetails = document.createElement("span");
  const subjectDot = document.createElement("i");
  subjectDot.className = `assignment-dot dot-${assignment.color}`;
  subjectDot.setAttribute("aria-hidden", "true");
  taskDetails.append(subjectDot, document.createTextNode(assignment.subject));
  if (assignment.detail) {
    const separator = document.createElement("b");
    separator.textContent = "·";
    taskDetails.append(" ", separator, ` ${assignment.detail}`);
  }
  copy.append(taskName, taskDetails);

  const dueDate = document.createElement("span");
  dueDate.className = `due-date ${due.className}`.trim();
  dueDate.textContent = due.label;

  item.append(checkButton, copy, dueDate);
  return item;
}

function renderAssignments() {
  taskList.replaceChildren(...assignments.map(createAssignmentElement));
  updateAssignmentCounts();
  updateAssignmentVisibility();
}

taskList.addEventListener("click", (event) => {
  const checkButton = event.target.closest(".task-check");
  if (!checkButton) return;

  const item = checkButton.closest(".assignment-item");
  const assignmentIndex = assignments.findIndex((assignment) => assignment.id === item.dataset.id);
  if (assignmentIndex < 0) return;
  const nextAssignments = assignments.map((assignment, index) => index === assignmentIndex
    ? { ...assignment, completed: !assignment.completed }
    : assignment);
  if (!persistAssignments(nextAssignments)) return;
  assignments = nextAssignments;
  renderAssignments();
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

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!taskForm.reportValidity()) return;

  const formData = new FormData(taskForm);
  const title = String(formData.get("title")).trim();
  const subject = String(formData.get("subject")).trim() || "General";
  const nextAssignments = [{
    id: `task-${Date.now()}-${++taskIdSequence}`,
    title,
    subject,
    detail: "",
    dueDate: String(formData.get("due")),
    completed: false,
    color: "purple",
  }, ...assignments];
  if (!persistAssignments(nextAssignments)) return;
  assignments = nextAssignments;
  taskForm.reset();
  taskDialog.close();
  renderAssignments();
});

loadAssignments();
renderAssignments();

window.addEventListener("campus-data-restored", () => {
  loadAssignments();
  renderAssignments();
});

window.addEventListener("storage", (event) => {
  if (event.key === taskStorageKey) {
    loadAssignments();
    renderAssignments();
  }
});
