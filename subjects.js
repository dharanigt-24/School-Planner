document.documentElement.classList.add("js");

const initialSubjects = [
  { id: "subject-psy-101", name: "Introduction to Psychology", code: "PSY 101", department: "Psychology", instructor: "Dr. Sarah Chen", credits: 3, description: "Explore how people think, learn, and connect through the foundations of modern psychology.", color: "lilac" },
  { id: "subject-math-202", name: "Calculus II", code: "MATH 202", department: "Mathematics", instructor: "Prof. Marcus Lee", credits: 4, description: "Build on differential calculus with integration, sequences, and applications.", color: "blue" },
  { id: "subject-env-110", name: "Environmental Science", code: "ENV 110", department: "Environmental Science", instructor: "Dr. Emily Park", credits: 3, description: "Study ecosystems, sustainability, and the relationship between people and the environment.", color: "mint" },
  { id: "subject-eng-215", name: "Creative Writing Workshop", code: "ENG 215", department: "English & Creative Arts", instructor: "Ms. Olivia Brooks", credits: 3, description: "Develop your writing through prompts, workshop conversations, and thoughtful revision.", color: "peach" },
  { id: "subject-bio-204", name: "Cellular Biology", code: "BIO 204", department: "Biology", instructor: "Dr. Daniel Kim", credits: 3, description: "Examine the structures and processes that make life possible at the cellular level.", color: "gold" },
  { id: "subject-hist-130", name: "Modern World History", code: "HIST 130", department: "History", instructor: "Dr. Aisha Patel", credits: 2, description: "Connect major events and ideas that shaped the modern world.", color: "rose" },
];

const storageKey = "campus-subjects-v1";
const subjectGrid = document.querySelector("#subject-grid");
const searchInput = document.querySelector("#subject-search");
const departmentFilter = document.querySelector("#department-filter");
const subjectEmpty = document.querySelector("#subject-empty");
const subjectDialog = document.querySelector("#subject-dialog");
const deleteSubjectDialog = document.querySelector("#delete-subject-dialog");
const subjectForm = document.querySelector("#subject-form");
const feedback = document.querySelector("#subject-feedback");
const formError = document.querySelector("#subject-form-error");
let subjects = initialSubjects.map((subject) => ({ ...subject }));
let selectedSubjectId = initialSubjects[0].id;
let editingSubjectId = null;
let deletingSubjectId = null;
let subjectIdSequence = 0;

function showFeedback(message, type) {
  feedback.replaceChildren(document.createTextNode(message));
  feedback.className = `subject-feedback feedback-${type}`;
  feedback.hidden = false;

  const dismiss = document.createElement("button");
  dismiss.className = "feedback-dismiss";
  dismiss.type = "button";
  dismiss.setAttribute("aria-label", "Dismiss message");
  dismiss.textContent = "×";
  dismiss.addEventListener("click", () => {
    feedback.hidden = true;
  });
  feedback.append(dismiss);
}

function isValidSubject(subject) {
  return subject && typeof subject.id === "string" && subject.id.length > 0
    && typeof subject.name === "string" && subject.name.trim().length > 0 && subject.name.length <= 70
    && typeof subject.code === "string" && subject.code.trim().length > 0 && subject.code.length <= 20
    && typeof subject.department === "string" && subject.department.trim().length > 0 && subject.department.length <= 50
    && typeof subject.instructor === "string" && subject.instructor.length <= 60
    && Number.isInteger(subject.credits) && subject.credits >= 1 && subject.credits <= 12
    && typeof subject.description === "string" && subject.description.length <= 240
    && ["lilac", "blue", "mint", "peach", "gold", "rose"].includes(subject.color);
}

function isValidSavedState(saved) {
  if (!saved || saved.version !== 1 || !Array.isArray(saved.subjects) || !saved.subjects.every(isValidSubject)) return false;
  const ids = new Set(saved.subjects.map((subject) => subject.id));
  const codes = new Set(saved.subjects.map((subject) => subject.code.trim().toLowerCase()));
  return ids.size === saved.subjects.length && codes.size === saved.subjects.length;
}

function loadSubjects() {
  let serialized;
  try {
    serialized = window.localStorage.getItem(storageKey);
  } catch (error) {
    console.error("Could not read saved subjects.", error);
    showFeedback("Your browser blocked access to saved subjects. Changes may not persist.", "error");
    return;
  }
  if (!serialized) return;

  let saved;
  try {
    saved = JSON.parse(serialized);
  } catch (error) {
    console.error("Saved subject data is not valid JSON.", error);
    showFeedback("Saved subjects could not be loaded. The sample catalog is shown instead.", "error");
    return;
  }
  if (!isValidSavedState(saved)) {
    console.error("Saved subject data did not match the expected format.");
    showFeedback("Saved subject data has an unsupported format. The sample catalog is shown instead.", "error");
    return;
  }
  subjects = saved.subjects;
}

function saveSubjects(nextSubjects, message) {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify({ version: 1, subjects: nextSubjects }));
  } catch (error) {
    console.error("Could not save subject changes.", error);
    showFeedback("Changes could not be saved in this browser. Check storage availability and try again.", "error");
    return false;
  }
  subjects = nextSubjects;
  render();
  if (message) showFeedback(message, "success");
  return true;
}

function getFilteredSubjects() {
  const query = searchInput.value.trim().toLowerCase();
  const department = departmentFilter.value;
  return subjects.filter((subject) => {
    const searchableText = `${subject.name} ${subject.code} ${subject.department} ${subject.instructor} ${subject.description}`.toLowerCase();
    return (!query || searchableText.includes(query))
      && (department === "all" || subject.department === department);
  });
}

function createSubjectCard(subject, selected) {
  const card = document.createElement("button");
  card.type = "button";
  card.className = `subject-card${selected ? " selected" : ""}`;
  card.setAttribute("aria-pressed", String(selected));
  card.setAttribute("aria-label", `${subject.code}, ${subject.name}, ${subject.department}`);

  const icon = document.createElement("span");
  icon.className = `subject-card-icon subject-color-${subject.color}`;
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = subject.code.split(/\s+/)[0].slice(0, 3);

  const copy = document.createElement("span");
  copy.className = "subject-card-copy";
  const titleRow = document.createElement("span");
  titleRow.className = "subject-card-title-row";
  const name = document.createElement("strong");
  name.textContent = subject.name;
  const code = document.createElement("span");
  code.className = "subject-card-code";
  code.textContent = subject.code;
  titleRow.append(name, code);

  const department = document.createElement("span");
  department.className = "subject-card-department";
  department.textContent = subject.department;
  const instructor = document.createElement("span");
  instructor.className = "subject-card-instructor";
  instructor.textContent = subject.instructor || "Instructor not assigned";
  copy.append(titleRow, department, instructor);

  const credits = document.createElement("span");
  credits.className = "subject-card-credits";
  const creditValue = document.createElement("strong");
  creditValue.textContent = String(subject.credits);
  const creditLabel = document.createElement("span");
  creditLabel.textContent = subject.credits === 1 ? "credit" : "credits";
  credits.append(creditValue, creditLabel);

  card.append(icon, copy, credits);
  card.addEventListener("click", () => {
    selectedSubjectId = subject.id;
    renderCatalog();
  });
  return card;
}

function createDetailRow(label, value) {
  const row = document.createElement("div");
  row.className = "subject-detail-row";
  const key = document.createElement("span");
  key.textContent = label;
  const content = document.createElement("strong");
  content.textContent = value || "Not assigned";
  row.append(key, content);
  return row;
}

function renderDetails() {
  const details = document.querySelector("#subject-details");
  details.replaceChildren();
  const subject = subjects.find((entry) => entry.id === selectedSubjectId);
  if (!subject) {
    const empty = document.createElement("div");
    empty.className = "subject-detail-empty";
    empty.textContent = "Select a subject to view its details, or add a new subject to the catalog.";
    details.append(empty);
    return;
  }

  const eyebrow = document.createElement("p");
  eyebrow.className = "subject-detail-kicker";
  eyebrow.textContent = "SUBJECT DETAILS";
  const titleRow = document.createElement("div");
  titleRow.className = "subject-detail-title-row";
  const icon = document.createElement("span");
  icon.className = `subject-detail-icon subject-color-${subject.color}`;
  icon.textContent = subject.code.split(/\s+/)[0].slice(0, 3);
  icon.setAttribute("aria-hidden", "true");
  const headingWrap = document.createElement("div");
  const heading = document.createElement("h2");
  heading.textContent = subject.name;
  const code = document.createElement("p");
  code.className = "subject-detail-code";
  code.textContent = subject.code;
  headingWrap.append(heading, code);
  titleRow.append(icon, headingWrap);

  const description = document.createElement("p");
  description.className = "subject-detail-description";
  description.textContent = subject.description || "No course overview has been added yet.";

  const rows = document.createElement("div");
  rows.className = "subject-detail-rows";
  rows.append(
    createDetailRow("Department", subject.department),
    createDetailRow("Instructor", subject.instructor),
    createDetailRow("Credits", `${subject.credits} ${subject.credits === 1 ? "credit" : "credits"}`),
  );

  const actions = document.createElement("div");
  actions.className = "subject-detail-actions";
  const editButton = document.createElement("button");
  editButton.type = "button";
  editButton.className = "button button-primary subject-edit-button";
  editButton.textContent = "Edit subject";
  editButton.addEventListener("click", () => openSubjectDialog(subject));
  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "subject-delete-button";
  deleteButton.textContent = "Delete";
  deleteButton.addEventListener("click", () => openDeleteDialog(subject));
  actions.append(editButton, deleteButton);
  details.append(eyebrow, titleRow, description, rows, actions);
}

function renderStats() {
  const departments = new Set(subjects.map((subject) => subject.department.trim().toLowerCase()));
  const instructors = new Set(subjects.map((subject) => subject.instructor.trim().toLowerCase()).filter(Boolean));
  const credits = subjects.reduce((total, subject) => total + subject.credits, 0);
  document.querySelector("#subject-count").textContent = String(subjects.length);
  document.querySelector("#department-count").textContent = String(departments.size);
  document.querySelector("#instructor-count").textContent = String(instructors.size);
  document.querySelector("#credit-count").textContent = String(credits);
}

function renderDepartmentFilter() {
  const currentDepartment = departmentFilter.value;
  const departments = [...new Set(subjects.map((subject) => subject.department))]
    .sort((left, right) => left.localeCompare(right));
  departmentFilter.replaceChildren(new Option("All departments", "all"));
  departments.forEach((department) => departmentFilter.add(new Option(department, department)));
  departmentFilter.value = departments.includes(currentDepartment) ? currentDepartment : "all";
}

function renderCatalog() {
  const filtered = getFilteredSubjects();
  if (!filtered.some((subject) => subject.id === selectedSubjectId)) selectedSubjectId = filtered[0]?.id || null;
  subjectGrid.replaceChildren();
  filtered.forEach((subject) => {
    subjectGrid.append(createSubjectCard(subject, subject.id === selectedSubjectId));
  });
  subjectEmpty.hidden = filtered.length > 0;
  document.querySelector("#subject-list-count").textContent = String(filtered.length).padStart(2, "0");
  document.querySelector("#subject-results-label").textContent = `${filtered.length} ${filtered.length === 1 ? "subject" : "subjects"}`;
  renderDetails();
}

function render() {
  renderStats();
  renderDepartmentFilter();
  renderCatalog();
}

function openSubjectDialog(subject) {
  subjectForm.reset();
  formError.hidden = true;
  editingSubjectId = subject?.id || null;
  document.querySelector("#subject-dialog-title").textContent = subject ? "Edit subject" : "Add a subject";
  document.querySelector("#subject-submit-label").textContent = subject ? "Save changes" : "Add subject";
  if (subject) {
    document.querySelector("#subject-name").value = subject.name;
    document.querySelector("#subject-code").value = subject.code;
    document.querySelector("#subject-department").value = subject.department;
    document.querySelector("#subject-instructor").value = subject.instructor;
    document.querySelector("#subject-credits").value = String(subject.credits);
    document.querySelector("#subject-color").value = subject.color;
    document.querySelector("#subject-description").value = subject.description;
  }
  subjectDialog.showModal();
  document.querySelector("#subject-name").focus();
}

function openDeleteDialog(subject) {
  deletingSubjectId = subject.id;
  document.querySelector("#delete-subject-name").textContent = `${subject.name} (${subject.code})`;
  deleteSubjectDialog.showModal();
}

document.querySelector("#add-subject-button").addEventListener("click", () => openSubjectDialog());
document.querySelector("#subject-search").addEventListener("input", renderCatalog);
document.querySelector("#department-filter").addEventListener("change", renderCatalog);
document.querySelector("#confirm-delete-subject").addEventListener("click", () => {
  const subject = subjects.find((entry) => entry.id === deletingSubjectId);
  if (!subject) {
    deleteSubjectDialog.close();
    return;
  }
  const nextSubjects = subjects.filter((entry) => entry.id !== subject.id);
  if (!saveSubjects(nextSubjects, `${subject.code} was removed from the catalog.`)) return;
  selectedSubjectId = nextSubjects[0]?.id || null;
  deleteSubjectDialog.close();
  renderCatalog();
});
document.querySelector("#cancel-delete-subject").addEventListener("click", () => deleteSubjectDialog.close());

subjectForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!subjectForm.reportValidity()) return;

  const formData = new FormData(subjectForm);
  const code = String(formData.get("code")).trim();
  const duplicate = subjects.some((subject) => subject.id !== editingSubjectId
    && subject.code.trim().toLowerCase() === code.toLowerCase());
  if (duplicate) {
    formError.textContent = "A subject with this code already exists.";
    formError.hidden = false;
    document.querySelector("#subject-code").focus();
    return;
  }

  const subject = {
    id: editingSubjectId || `subject-${Date.now()}-${++subjectIdSequence}`,
    name: String(formData.get("name")).trim(),
    code,
    department: String(formData.get("department")).trim(),
    instructor: String(formData.get("instructor")).trim(),
    credits: Number(formData.get("credits")),
    description: String(formData.get("description")).trim(),
    color: String(formData.get("color")),
  };
  const wasEditing = Boolean(editingSubjectId);
  const nextSubjects = wasEditing
    ? subjects.map((entry) => entry.id === subject.id ? subject : entry)
    : [...subjects, subject];
  if (!saveSubjects(nextSubjects, wasEditing ? `${subject.code} details were updated.` : `${subject.code} was added to the catalog.`)) return;

  selectedSubjectId = subject.id;
  searchInput.value = "";
  departmentFilter.value = "all";
  subjectDialog.close();
  editingSubjectId = null;
  render();
});

document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchInput.focus();
  }
});

loadSubjects();
render();
