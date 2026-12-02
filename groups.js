document.documentElement.classList.add("js");

const initialState = {
  groups: [
    { id: "group-calculus", name: "Calculus Study Circle", course: "MATH 202 · Calculus II", description: "We work through the weekly problem sets together, compare approaches, and make time for questions before quizzes.", day: "Tuesday", time: "16:00", location: "Willow Library · Study Room 2", memberCount: 4, capacity: 8, color: "lilac" },
    { id: "group-biology", name: "Bio Lab Study Buddies", course: "BIO 204 · Cellular Biology", description: "A friendly place to review lecture notes, prep for labs, and help each other make sense of the small stuff.", day: "Wednesday", time: "15:30", location: "Science Center · Commons", memberCount: 5, capacity: 8, color: "mint" },
    { id: "group-writing", name: "The Draft Room", course: "ENG 215 · Creative Writing", description: "Bring a page, a prompt, or just an idea. We share work-in-progress and give thoughtful, kind feedback.", day: "Thursday", time: "16:00", location: "Arts Building · Studio 3", memberCount: 6, capacity: 10, color: "peach" },
    { id: "group-psychology", name: "Psychology Peer Review", course: "PSY 101 · Psychology", description: "Review readings and practice explaining the big concepts in plain language before discussion day.", day: "Monday", time: "16:30", location: "North Hall · Room 210", memberCount: 3, capacity: 6, color: "blue" },
    { id: "group-climate", name: "Campus Climate Collective", course: "ENV 110 · Environmental Science", description: "Students sharing ideas and small actions for a more sustainable campus and a healthier local environment.", day: "Friday", time: "13:00", location: "Science Center · Green Lab", memberCount: 7, capacity: 12, color: "gold" },
    { id: "group-first-year", name: "First-Year Focus", course: "Study skills · All subjects", description: "Meet other first-year students, set weekly study goals, and share the tips that make college life easier.", day: "Sunday", time: "14:00", location: "Willow Library · Atrium", memberCount: 8, capacity: 12, color: "rose" },
  ],
  sections: [
    { id: "section-psy-101-01", code: "PSY 101-01", course: "Introduction to Psychology", instructor: "Dr. Sarah Chen", day: "Monday / Wednesday", time: "09:00", location: "North Hall · Room 204", enrolled: 22, capacity: 30, color: "lilac" },
    { id: "section-math-202-02", code: "MATH 202-02", course: "Calculus II", instructor: "Prof. Marcus Lee", day: "Tuesday / Thursday", time: "10:30", location: "Science Hall · Room 312", enrolled: 24, capacity: 30, color: "blue" },
    { id: "section-env-110-01", code: "ENV 110-01", course: "Environmental Science", instructor: "Dr. Emily Park", day: "Monday / Wednesday", time: "13:00", location: "North Hall · Room 108", enrolled: 18, capacity: 28, color: "mint" },
    { id: "section-eng-215-01", code: "ENG 215-01", course: "Creative Writing Workshop", instructor: "Ms. Olivia Brooks", day: "Tuesday / Thursday", time: "14:30", location: "Arts Building · Room 06", enrolled: 15, capacity: 24, color: "peach" },
  ],
  groupMemberships: ["group-calculus", "group-psychology"],
  sectionEnrollments: ["section-psy-101-01", "section-math-202-02"],
};

const storageKey = "campus-groups-sections-v1";
const communityItems = document.querySelector("#community-items");
const communitySearch = document.querySelector("#community-search");
const communityEmpty = document.querySelector("#community-empty");
const communityDetails = document.querySelector("#community-details");
const groupDialog = document.querySelector("#group-dialog");
const sectionDialog = document.querySelector("#section-dialog");
const groupForm = document.querySelector("#new-group-form");
const sectionForm = document.querySelector("#new-section-form");
const feedback = document.querySelector("#community-feedback");
const filterButtons = document.querySelectorAll(".community-filter");
const tabButtons = document.querySelectorAll(".community-tab");
let state = structuredClone(initialState);
let activeTab = "groups";
let activeFilter = "all";
let selectedItemId = initialState.groups[0].id;
let itemIdSequence = 0;

function showFeedback(message, type) {
  feedback.replaceChildren(document.createTextNode(message));
  feedback.className = `community-feedback feedback-${type}`;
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

function validGroup(group) {
  return group && typeof group.id === "string" && typeof group.name === "string" && group.name.trim().length > 0
    && group.name.length <= 60 && typeof group.course === "string" && group.course.length <= 50
    && typeof group.description === "string" && group.description.length <= 240
    && typeof group.day === "string" && typeof group.time === "string"
    && typeof group.location === "string" && group.location.length <= 70
    && Number.isInteger(group.memberCount) && Number.isInteger(group.capacity)
    && group.memberCount >= 0 && group.capacity >= 2 && group.capacity <= 40
    && group.memberCount <= group.capacity && ["lilac", "mint", "peach", "blue", "gold", "rose"].includes(group.color);
}

function validSection(section) {
  return section && typeof section.id === "string" && typeof section.code === "string" && section.code.trim().length > 0
    && section.code.length <= 20 && typeof section.course === "string" && section.course.trim().length > 0
    && section.course.length <= 60 && typeof section.instructor === "string" && section.instructor.length <= 50
    && typeof section.day === "string" && typeof section.time === "string"
    && typeof section.location === "string" && section.location.length <= 70
    && Number.isInteger(section.enrolled) && Number.isInteger(section.capacity)
    && section.enrolled >= 0 && section.capacity >= 1 && section.capacity <= 500
    && section.enrolled <= section.capacity && ["lilac", "mint", "peach", "blue", "gold", "rose"].includes(section.color);
}

function validState(saved) {
  return saved && saved.version === 1 && Array.isArray(saved.groups) && saved.groups.every(validGroup)
    && Array.isArray(saved.sections) && saved.sections.every(validSection)
    && Array.isArray(saved.groupMemberships) && saved.groupMemberships.every((id) => typeof id === "string" && saved.groups.some((group) => group.id === id))
    && Array.isArray(saved.sectionEnrollments) && saved.sectionEnrollments.every((id) => typeof id === "string" && saved.sections.some((section) => section.id === id))
    && new Set(saved.groups.map((group) => group.id)).size === saved.groups.length
    && new Set(saved.sections.map((section) => section.id)).size === saved.sections.length
    && new Set(saved.groupMemberships).size === saved.groupMemberships.length
    && new Set(saved.sectionEnrollments).size === saved.sectionEnrollments.length;
}

function loadState() {
  let serialized;
  try {
    serialized = window.localStorage.getItem(storageKey);
  } catch (error) {
    console.error("Could not read group and section data.", error);
    showFeedback("Your browser blocked access to saved groups and sections. Changes may not persist.", "error");
    return;
  }
  if (!serialized) return;

  let saved;
  try {
    saved = JSON.parse(serialized);
  } catch (error) {
    console.error("Saved group and section data is not valid JSON.", error);
    showFeedback("Saved group and section data could not be loaded. The sample listings are shown instead.", "error");
    return;
  }
  if (!validState(saved)) {
    console.error("Saved group and section data did not match the expected format.");
    showFeedback("Saved group and section data has an unsupported format. The sample listings are shown instead.", "error");
    return;
  }
  state = saved;
}

function saveState(nextState, successMessage) {
  const serialized = JSON.stringify({ version: 1, ...nextState });
  try {
    window.localStorage.setItem(storageKey, serialized);
  } catch (error) {
    console.error("Could not save group and section changes.", error);
    showFeedback("Changes could not be saved in this browser. Check storage availability and try again.", "error");
    return false;
  }
  state = nextState;
  render();
  if (successMessage) showFeedback(successMessage, "success");
  return true;
}

function getItems() {
  return state[activeTab];
}

function getSelectedItem() {
  return getItems().find((item) => item.id === selectedItemId);
}

function isMine(item) {
  return activeTab === "groups"
    ? state.groupMemberships.includes(item.id)
    : state.sectionEnrollments.includes(item.id);
}

function openSpots(item) {
  return activeTab === "groups" ? item.capacity - item.memberCount : item.capacity - item.enrolled;
}

function getFilteredItems() {
  const query = communitySearch.value.trim().toLowerCase();
  return getItems().filter((item) => {
    const text = activeTab === "groups"
      ? `${item.name} ${item.course} ${item.description} ${item.day} ${item.location}`
      : `${item.course} ${item.code} ${item.instructor} ${item.day} ${item.location}`;
    const matchesQuery = !query || text.toLowerCase().includes(query);
    const matchesFilter = activeFilter === "all"
      || (activeFilter === "open" && openSpots(item) > 0)
      || (activeFilter === "mine" && isMine(item));
    return matchesQuery && matchesFilter;
  });
}

function formatTime(value) {
  const [hours, minutes] = value.split(":").map(Number);
  const suffix = hours >= 12 ? "PM" : "AM";
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

function setActiveTab(tab) {
  activeTab = tab;
  activeFilter = "all";
  communitySearch.value = "";
  const items = getItems();
  selectedItemId = items[0]?.id || null;
  tabButtons.forEach((button) => {
    const selected = button.dataset.tab === activeTab;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-selected", String(selected));
  });
  filterButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.filter === "all");
  });
  document.querySelector("#community-items").setAttribute("aria-labelledby", `${tab}-tab`);
  document.querySelector("#community-list-title").textContent = tab === "groups" ? "Find your community" : "Find your class section";
  document.querySelector("#community-list-subtitle").textContent = tab === "groups"
    ? "Study groups and class sections for you"
    : "Choose the time and class that work for you";
  document.querySelector('[data-filter="mine"]').textContent = tab === "groups" ? "My groups" : "My sections";
  render();
}

function makeTag(text, className) {
  const tag = document.createElement("span");
  tag.className = className;
  tag.textContent = text;
  return tag;
}

function createGroupCard(group, selected) {
  const card = document.createElement("button");
  card.type = "button";
  card.className = `community-item group-item${selected ? " selected" : ""}`;
  card.setAttribute("aria-pressed", String(selected));
  card.setAttribute("aria-label", `${group.name}, ${group.memberCount} of ${group.capacity} members${isMine(group) ? ", joined" : ""}`);

  const avatar = document.createElement("span");
  avatar.className = `community-item-icon icon-${group.color}`;
  avatar.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2"/><path d="M3.5 19v-1.5a5.5 5.5 0 0 1 11 0V19h-11ZM15 14a4 4 0 0 1 5.5 3.5V19h-3"/></svg>';

  const info = document.createElement("span");
  info.className = "community-item-info";
  const titleRow = document.createElement("span");
  titleRow.className = "community-item-title-row";
  const name = document.createElement("strong");
  name.textContent = group.name;
  titleRow.append(name);
  if (isMine(group)) titleRow.append(makeTag("JOINED", "listing-state state-joined"));
  const course = document.createElement("span");
  course.className = "community-item-course";
  course.textContent = group.course;
  const meta = document.createElement("span");
  meta.className = "community-item-meta";
  meta.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M7.5 3.5v3M16.5 3.5v3M3.5 9.5h17"/></svg>';
  const metaText = document.createElement("span");
  metaText.textContent = `${group.day} · ${formatTime(group.time)} · ${group.location}`;
  meta.append(metaText);
  info.append(titleRow, course, meta);

  const count = document.createElement("span");
  count.className = "community-seat-count";
  count.innerHTML = `<strong>${group.memberCount}/${group.capacity}</strong><span>members</span>`;
  card.append(avatar, info, count);
  card.addEventListener("click", () => {
    selectedItemId = group.id;
    render();
  });
  return card;
}

function createSectionCard(section, selected) {
  const card = document.createElement("button");
  card.type = "button";
  card.className = `community-item section-item${selected ? " selected" : ""}`;
  card.setAttribute("aria-pressed", String(selected));
  card.setAttribute("aria-label", `${section.code}, ${section.course}, ${section.enrolled} of ${section.capacity} enrolled${isMine(section) ? ", enrolled by you" : ""}`);

  const icon = document.createElement("span");
  icon.className = `community-item-icon icon-${section.color}`;
  icon.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 8h2v2H8zM14 8h2v2h-2zM8 14h2v2H8zM14 14h2v2h-2z"/></svg>';

  const info = document.createElement("span");
  info.className = "community-item-info";
  const titleRow = document.createElement("span");
  titleRow.className = "community-item-title-row";
  const name = document.createElement("strong");
  name.textContent = section.course;
  titleRow.append(name);
  if (isMine(section)) titleRow.append(makeTag("ENROLLED", "listing-state state-enrolled"));
  const course = document.createElement("span");
  course.className = "community-item-course";
  course.textContent = `${section.code} · ${section.instructor}`;
  const meta = document.createElement("span");
  meta.className = "community-item-meta";
  meta.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M7.5 3.5v3M16.5 3.5v3M3.5 9.5h17"/></svg>';
  const metaText = document.createElement("span");
  metaText.textContent = `${section.day} · ${formatTime(section.time)} · ${section.location}`;
  meta.append(metaText);
  info.append(titleRow, course, meta);

  const seats = document.createElement("span");
  seats.className = "community-seat-count";
  seats.innerHTML = `<strong>${openSpots(section)}</strong><span>seats left</span>`;
  card.append(icon, info, seats);
  card.addEventListener("click", () => {
    selectedItemId = section.id;
    render();
  });
  return card;
}

function renderList() {
  const filtered = getFilteredItems();
  if (!filtered.some((item) => item.id === selectedItemId)) selectedItemId = filtered[0]?.id || null;
  communityItems.replaceChildren();
  filtered.forEach((item) => {
    communityItems.append(activeTab === "groups"
      ? createGroupCard(item, item.id === selectedItemId)
      : createSectionCard(item, item.id === selectedItemId));
  });
  communityEmpty.hidden = filtered.length > 0;
  document.querySelector("#community-list-count").textContent = String(filtered.length).padStart(2, "0");
  document.querySelector("#all-filter-count").textContent = String(getItems().length);
  document.querySelector("#open-filter-count").textContent = String(getItems().filter((item) => openSpots(item) > 0).length);
  document.querySelector("#groups-tab-count").textContent = String(state.groups.length);
  document.querySelector("#sections-tab-count").textContent = String(state.sections.length);
  renderDetails();
}

function renderDetails() {
  communityDetails.replaceChildren();
  const item = getSelectedItem();
  if (!item) {
    const empty = document.createElement("div");
    empty.className = "community-detail-empty";
    empty.textContent = activeTab === "groups"
      ? "No study groups match this view. Create one and invite classmates to join."
      : "No class sections match this view. Add a section to get started.";
    communityDetails.append(empty);
    return;
  }

  const eyebrow = document.createElement("p");
  eyebrow.className = "details-kicker";
  eyebrow.textContent = activeTab === "groups" ? "STUDENT GROUP" : "CLASS SECTION";
  const icon = document.createElement("span");
  icon.className = `community-detail-icon icon-${item.color}`;
  icon.innerHTML = activeTab === "groups"
    ? '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2"/><path d="M3.5 19v-1.5a5.5 5.5 0 0 1 11 0V19h-11ZM15 14a4 4 0 0 1 5.5 3.5V19h-3"/></svg>'
    : '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 8h2v2H8zM14 8h2v2h-2zM8 14h2v2H8zM14 14h2v2h-2z"/></svg>';
  const heading = document.createElement("h2");
  heading.textContent = activeTab === "groups" ? item.name : item.course;
  const subheading = document.createElement("p");
  subheading.className = "community-detail-subtitle";
  subheading.textContent = activeTab === "groups" ? item.course : item.code;
  const description = document.createElement("p");
  description.className = "community-detail-description";
  description.textContent = activeTab === "groups" ? item.description : `${item.course} with ${item.instructor}. Choose this section to add it to your class schedule.`;

  const detailRows = document.createElement("div");
  detailRows.className = "community-detail-rows";
  const details = activeTab === "groups"
    ? [["When", `${item.day} · ${formatTime(item.time)}`], ["Where", item.location], ["Members", `${item.memberCount} of ${item.capacity}`]]
    : [["Instructor", item.instructor], ["When", `${item.day} · ${formatTime(item.time)}`], ["Where", item.location], ["Enrollment", `${item.enrolled} of ${item.capacity}`]];
  details.forEach(([label, value]) => {
    const row = document.createElement("div");
    row.className = "community-detail-row";
    const key = document.createElement("span");
    key.textContent = label;
    const content = document.createElement("strong");
    content.textContent = value;
    row.append(key, content);
    detailRows.append(row);
  });

  const ratio = activeTab === "groups" ? item.memberCount / item.capacity : item.enrolled / item.capacity;
  const progress = document.createElement("div");
  progress.className = "community-progress-track";
  const progressValue = document.createElement("span");
  progressValue.style.width = `${ratio * 100}%`;
  progress.append(progressValue);

  const availability = document.createElement("div");
  availability.className = "community-spots-note";
  const spots = openSpots(item);
  availability.textContent = spots > 0
    ? `${spots} ${activeTab === "groups" ? "group spots" : "class seats"} available`
    : activeTab === "groups" ? "This group is full" : "This section is full";

  const action = document.createElement("button");
  action.type = "button";
  action.className = `community-join-button${isMine(item) ? " joined" : ""}`;
  action.textContent = isMine(item)
    ? activeTab === "groups" ? "Leave group" : "Drop section"
    : activeTab === "groups" ? "Join group" : "Enroll in section";
  action.disabled = !isMine(item) && spots <= 0;
  action.addEventListener("click", () => toggleMembership(item));

  const hint = document.createElement("p");
  hint.className = "community-detail-hint";
  hint.textContent = isMine(item)
    ? activeTab === "groups" ? "You're part of this group. Keep an eye on the meeting details." : "You're enrolled. This section is part of your schedule."
    : activeTab === "groups" ? "Join to meet classmates and learn together." : "Enroll to save your seat in this class.";

  const iconRow = document.createElement("div");
  iconRow.className = "community-detail-title-row";
  iconRow.append(icon, heading);
  communityDetails.append(eyebrow, iconRow, subheading, description, detailRows, progress, availability, action, hint);
}

function renderStats() {
  const openSeats = state.sections.reduce((total, section) => total + Math.max(0, section.capacity - section.enrolled), 0);
  document.querySelector("#group-count").textContent = String(state.groups.length);
  document.querySelector("#section-count").textContent = String(state.sections.length);
  document.querySelector("#open-seat-count").textContent = String(openSeats);
  document.querySelector("#membership-count").textContent = String(state.groupMemberships.length + state.sectionEnrollments.length);
}

function render() {
  renderStats();
  renderList();
}

function toggleMembership(item) {
  const isGroup = activeTab === "groups";
  const memberList = isGroup ? state.groupMemberships : state.sectionEnrollments;
  const alreadyJoined = memberList.includes(item.id);
  if (!alreadyJoined && openSpots(item) <= 0) return;

  const nextState = {
    groups: state.groups.map((entry) => entry.id === item.id && isGroup
      ? { ...entry, memberCount: entry.memberCount + (alreadyJoined ? -1 : 1) }
      : entry),
    sections: state.sections.map((entry) => entry.id === item.id && !isGroup
      ? { ...entry, enrolled: entry.enrolled + (alreadyJoined ? -1 : 1) }
      : entry),
    groupMemberships: isGroup
      ? alreadyJoined ? state.groupMemberships.filter((id) => id !== item.id) : [...state.groupMemberships, item.id]
      : state.groupMemberships,
    sectionEnrollments: isGroup
      ? state.sectionEnrollments
      : alreadyJoined ? state.sectionEnrollments.filter((id) => id !== item.id) : [...state.sectionEnrollments, item.id],
  };
  const label = isGroup
    ? alreadyJoined ? `You left ${item.name}.` : `You joined ${item.name}.`
    : alreadyJoined ? `You dropped ${item.code}.` : `You're enrolled in ${item.code}.`;
  saveState(nextState, label);
}

function openGroupDialog() {
  groupForm.reset();
  document.querySelector("#group-form-error").hidden = true;
  groupDialog.showModal();
  document.querySelector("#group-name").focus();
}

function openSectionDialog() {
  sectionForm.reset();
  document.querySelector("#section-form-error").hidden = true;
  sectionDialog.showModal();
  document.querySelector("#section-course").focus();
}

document.querySelector("#create-group-button").addEventListener("click", openGroupDialog);
document.querySelector("#create-section-button").addEventListener("click", openSectionDialog);

document.querySelector("#groups-tab").addEventListener("click", () => setActiveTab("groups"));
document.querySelector("#sections-tab").addEventListener("click", () => setActiveTab("sections"));

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach((filterButton) => {
      filterButton.classList.toggle("active", filterButton === button);
    });
    renderList();
  });
});

communitySearch.addEventListener("input", renderList);

document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    communitySearch.focus();
  }
});

groupForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!groupForm.reportValidity()) return;
  const formData = new FormData(groupForm);
  const name = String(formData.get("name")).trim();
  if (state.groups.some((group) => group.name.toLowerCase() === name.toLowerCase())) {
    const error = document.querySelector("#group-form-error");
    error.textContent = "A group with this name already exists.";
    error.hidden = false;
    document.querySelector("#group-name").focus();
    return;
  }
  const group = {
    id: `group-${Date.now()}-${++itemIdSequence}`,
    name,
    course: String(formData.get("course")).trim(),
    description: String(formData.get("description")).trim(),
    day: String(formData.get("day")),
    time: String(formData.get("time")),
    location: String(formData.get("location")).trim(),
    memberCount: 1,
    capacity: Number(formData.get("capacity")),
    color: ["lilac", "mint", "peach", "blue", "gold", "rose"][state.groups.length % 6],
  };
  const nextState = {
    ...state,
    groups: [...state.groups, group],
    groupMemberships: [...state.groupMemberships, group.id],
  };
  if (!saveState(nextState, `${group.name} is ready. You're the first member.`)) return;
  activeTab = "groups";
  activeFilter = "all";
  communitySearch.value = "";
  selectedItemId = group.id;
  groupDialog.close();
  filterButtons.forEach((button) => button.classList.toggle("active", button.dataset.filter === "all"));
  tabButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.tab === "groups");
    button.setAttribute("aria-selected", String(button.dataset.tab === "groups"));
  });
  document.querySelector("#community-items").setAttribute("aria-labelledby", "groups-tab");
  document.querySelector("#community-list-title").textContent = "Find your community";
  document.querySelector("#community-list-subtitle").textContent = "Study groups and class sections for you";
  document.querySelector('[data-filter="mine"]').textContent = "My groups";
  render();
});

sectionForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!sectionForm.reportValidity()) return;
  const formData = new FormData(sectionForm);
  const code = String(formData.get("code")).trim();
  if (state.sections.some((section) => section.code.toLowerCase() === code.toLowerCase())) {
    const error = document.querySelector("#section-form-error");
    error.textContent = "A section with this code already exists.";
    error.hidden = false;
    document.querySelector("#section-code").focus();
    return;
  }
  const section = {
    id: `section-${Date.now()}-${++itemIdSequence}`,
    code,
    course: String(formData.get("course")).trim(),
    instructor: String(formData.get("instructor")).trim(),
    day: String(formData.get("day")),
    time: String(formData.get("time")),
    location: String(formData.get("location")).trim(),
    enrolled: 0,
    capacity: Number(formData.get("capacity")),
    color: ["blue", "lilac", "mint", "peach", "gold", "rose"][state.sections.length % 6],
  };
  const nextState = { ...state, sections: [...state.sections, section] };
  if (!saveState(nextState, `${section.code} was added to the class sections.`)) return;
  activeTab = "sections";
  activeFilter = "all";
  communitySearch.value = "";
  selectedItemId = section.id;
  sectionDialog.close();
  filterButtons.forEach((button) => button.classList.toggle("active", button.dataset.filter === "all"));
  tabButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.tab === "sections");
    button.setAttribute("aria-selected", String(button.dataset.tab === "sections"));
  });
  document.querySelector("#community-items").setAttribute("aria-labelledby", "sections-tab");
  document.querySelector("#community-list-title").textContent = "Find your class section";
  document.querySelector("#community-list-subtitle").textContent = "Choose the time and class that work for you";
  document.querySelector('[data-filter="mine"]').textContent = "My sections";
  render();
});

loadState();
render();
