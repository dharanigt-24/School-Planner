document.documentElement.classList.add("js");

const teachers = [
  {
    id: "sarah-chen",
    name: "Dr. Sarah Chen",
    title: "Associate Professor",
    department: "Psychology",
    subject: "Introduction to Psychology",
    courses: "PSY 101 · Cognitive Science",
    office: "North Hall · 204B",
    email: "sarah.chen@campus.edu",
    initials: "SC",
    color: "lilac",
    bio: "Curious about how we think, learn, and connect. Happy to talk research, study strategies, or your next big question.",
    schedule: {
      mon: [["09:00", "10:15", "class", "Introduction to Psychology", "North Hall · 204"], ["10:30", "12:00", "office", "Student office hours", "North Hall · 204B"], ["13:00", "14:15", "class", "Cognitive Science", "North Hall · 208"]],
      tue: [["09:00", "11:00", "office", "Student office hours", "North Hall · 204B"], ["13:00", "14:15", "class", "Introduction to Psychology", "North Hall · 204"]],
      wed: [["09:00", "10:15", "class", "Introduction to Psychology", "North Hall · 204"], ["11:00", "12:30", "office", "Student office hours", "North Hall · 204B"], ["14:00", "15:00", "class", "Research seminar", "North Hall · 212"]],
      thu: [["10:00", "11:15", "class", "Cognitive Science", "North Hall · 208"], ["13:00", "15:00", "office", "Student office hours", "North Hall · 204B"]],
      fri: [["09:30", "11:30", "office", "Student office hours", "North Hall · 204B"], ["13:30", "14:45", "class", "Introduction to Psychology", "North Hall · 204"]],
    },
  },
  {
    id: "marcus-lee",
    name: "Prof. Marcus Lee",
    title: "Professor of Mathematics",
    department: "Mathematics",
    subject: "Calculus II",
    courses: "MATH 202 · Applied Mathematics",
    office: "North Hall · 318",
    email: "marcus.lee@campus.edu",
    initials: "ML",
    color: "blue",
    bio: "Making the beautiful patterns in mathematics a little easier to see. Bring your problem sets, proof ideas, and questions.",
    schedule: {
      mon: [["08:30", "09:45", "class", "Calculus II", "Science Hall · 312"], ["10:00", "11:30", "office", "Drop-in problem solving", "North Hall · 318"], ["13:00", "14:15", "class", "Applied Mathematics", "North Hall · 306"]],
      tue: [["09:00", "10:30", "office", "Drop-in problem solving", "North Hall · 318"], ["11:00", "12:15", "class", "Calculus II", "Science Hall · 312"], ["14:00", "15:15", "class", "Applied Mathematics", "North Hall · 306"]],
      wed: [["10:30", "11:45", "class", "Calculus II", "Science Hall · 312"], ["13:00", "15:00", "office", "Drop-in problem solving", "North Hall · 318"]],
      thu: [["08:30", "09:45", "class", "Applied Mathematics", "North Hall · 306"], ["10:00", "11:30", "office", "Drop-in problem solving", "North Hall · 318"], ["13:00", "14:15", "class", "Calculus II", "Science Hall · 312"]],
      fri: [["09:00", "10:15", "class", "Calculus II", "Science Hall · 312"], ["11:00", "12:30", "office", "Drop-in problem solving", "North Hall · 318"]],
    },
  },
  {
    id: "emily-park",
    name: "Dr. Emily Park",
    title: "Assistant Professor",
    department: "Environmental Science",
    subject: "Environmental Science",
    courses: "ENV 110 · Conservation Biology",
    office: "Science Center · 226",
    email: "emily.park@campus.edu",
    initials: "EP",
    color: "mint",
    bio: "Field researcher, campus gardener, and advocate for a more sustainable future. Ask me about labs, fieldwork, or local ecosystems.",
    schedule: {
      mon: [["09:30", "11:00", "class", "Conservation Biology", "Science Center · 214"], ["11:30", "13:00", "office", "Student office hours", "Science Center · 226"], ["14:00", "15:15", "class", "Environmental Science", "Room 108"]],
      tue: [["09:00", "11:00", "office", "Student office hours", "Science Center · 226"], ["13:00", "15:00", "class", "Field ecology lab", "Science Center · Lab 2"]],
      wed: [["13:00", "14:15", "class", "Environmental Science", "Room 108"], ["14:30", "16:00", "office", "Student office hours", "Science Center · 226"]],
      thu: [["09:00", "10:15", "class", "Conservation Biology", "Science Center · 214"], ["11:00", "12:30", "office", "Student office hours", "Science Center · 226"]],
      fri: [["09:00", "11:00", "class", "Field ecology lab", "Outdoor classroom"], ["13:00", "15:00", "office", "Student office hours", "Science Center · 226"]],
    },
  },
  {
    id: "olivia-brooks",
    name: "Ms. Olivia Brooks",
    title: "Senior Lecturer",
    department: "English & Creative Arts",
    subject: "Creative Writing Workshop",
    courses: "ENG 215 · Writing & Rhetoric",
    office: "Arts Building · 112",
    email: "olivia.brooks@campus.edu",
    initials: "OB",
    color: "peach",
    bio: "Writer and enthusiastic reader of first drafts. Come by to talk story structure, revision, or the book you can't put down.",
    schedule: {
      mon: [["10:00", "11:15", "class", "Writing & Rhetoric", "Arts Building · 08"], ["13:00", "14:30", "office", "Writing consultations", "Arts Building · 112"]],
      tue: [["09:00", "10:30", "office", "Writing consultations", "Arts Building · 112"], ["13:00", "14:15", "class", "Creative Writing Workshop", "Arts Building · 06"]],
      wed: [["10:00", "11:15", "class", "Writing & Rhetoric", "Arts Building · 08"], ["12:00", "14:00", "office", "Writing consultations", "Arts Building · 112"]],
      thu: [["09:00", "10:30", "office", "Writing consultations", "Arts Building · 112"], ["14:30", "15:45", "class", "Creative Writing Workshop", "Arts Building · 06"]],
      fri: [["10:00", "11:15", "class", "Writing & Rhetoric", "Arts Building · 08"], ["12:00", "13:30", "office", "Writing consultations", "Arts Building · 112"]],
    },
  },
  {
    id: "daniel-kim",
    name: "Dr. Daniel Kim",
    title: "Associate Professor",
    department: "Biology",
    subject: "Cellular Biology",
    courses: "BIO 204 · Genetics",
    office: "Science Center · 314",
    email: "daniel.kim@campus.edu",
    initials: "DK",
    color: "gold",
    bio: "Exploring the tiny systems that make life possible. Always glad to help with lab reports, research ideas, and microscope mysteries.",
    schedule: {
      mon: [["08:30", "10:30", "class", "Cellular Biology lab", "Science Center · Lab 4"], ["11:00", "12:30", "office", "Student office hours", "Science Center · 314"], ["14:00", "15:15", "class", "Genetics", "Science Center · 208"]],
      tue: [["10:00", "11:15", "class", "Cellular Biology", "Science Center · 208"], ["12:30", "14:30", "office", "Student office hours", "Science Center · 314"]],
      wed: [["09:00", "10:30", "office", "Student office hours", "Science Center · 314"], ["13:00", "15:00", "class", "Cellular Biology lab", "Science Center · Lab 4"]],
      thu: [["10:00", "11:15", "class", "Genetics", "Science Center · 208"], ["12:00", "14:00", "office", "Student office hours", "Science Center · 314"]],
      fri: [["09:00", "10:15", "class", "Cellular Biology", "Science Center · 208"], ["11:00", "12:30", "office", "Student office hours", "Science Center · 314"]],
    },
  },
  {
    id: "aisha-patel",
    name: "Dr. Aisha Patel",
    title: "Professor of History",
    department: "History",
    subject: "Modern World History",
    courses: "HIST 130 · Public History",
    office: "Willow Library · 402",
    email: "aisha.patel@campus.edu",
    initials: "AP",
    color: "rose",
    bio: "Stories from the past help us make sense of the present. Let's talk primary sources, public history, and whose stories get told.",
    schedule: {
      mon: [["09:00", "10:15", "class", "Modern World History", "Humanities · 201"], ["11:00", "13:00", "office", "Student office hours", "Willow Library · 402"], ["14:00", "15:15", "class", "Public History", "Humanities · 106"]],
      tue: [["09:30", "11:30", "office", "Student office hours", "Willow Library · 402"], ["13:00", "14:15", "class", "Modern World History", "Humanities · 201"]],
      wed: [["09:00", "10:15", "class", "Modern World History", "Humanities · 201"], ["11:00", "12:00", "office", "Student office hours", "Willow Library · 402"]],
      thu: [["10:00", "11:15", "class", "Public History", "Humanities · 106"], ["12:00", "14:00", "office", "Student office hours", "Willow Library · 402"]],
      fri: [["09:30", "11:30", "office", "Student office hours", "Willow Library · 402"]],
    },
  },
];

const days = [
  { key: "mon", label: "Mon" },
  { key: "tue", label: "Tue" },
  { key: "wed", label: "Wed" },
  { key: "thu", label: "Thu" },
  { key: "fri", label: "Fri" },
];
const today = new Date();
const todayWeekday = days.find((day) => day.key === ["sun", "mon", "tue", "wed", "thu", "fri", "sat"][today.getDay()]);
const scheduleStart = 8 * 60;
const scheduleEnd = 17 * 60;
const teacherGrid = document.querySelector("#teacher-card-grid");
const searchInput = document.querySelector("#teacher-search");
const departmentFilter = document.querySelector("#department-filter");
const availabilityFilters = document.querySelectorAll(".availability-filter");
let selectedTeacherId = teachers[0].id;
let selectedDay = todayWeekday?.key || "mon";
let activeAvailabilityFilter = "all";

function toMinutes(time) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function formatTime(value) {
  const hours = Math.floor(value / 60);
  const minutes = value % 60;
  const suffix = hours >= 12 ? "PM" : "AM";
  const displayHour = hours % 12 || 12;
  return `${displayHour}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

function getEvents(teacher, dayKey) {
  return [...(teacher.schedule[dayKey] || [])].sort((first, second) => toMinutes(first[0]) - toMinutes(second[0]));
}

function getScheduleSegments(teacher, dayKey) {
  const events = getEvents(teacher, dayKey);
  const segments = [];
  let cursor = scheduleStart;

  events.forEach(([start, end, type, title, location]) => {
    const startMinutes = toMinutes(start);
    const endMinutes = toMinutes(end);
    if (startMinutes > cursor) {
      segments.push({ start: cursor, end: startMinutes, type: "available", title: "Available to meet", location: "Open office hours" });
    }
    if (endMinutes > cursor) {
      segments.push({ start: Math.max(cursor, startMinutes), end: endMinutes, type, title, location });
      cursor = endMinutes;
    }
  });

  if (cursor < scheduleEnd) {
    segments.push({ start: cursor, end: scheduleEnd, type: "available", title: "Available to meet", location: "Open office hours" });
  }
  return segments;
}

function hasAvailability(teacher, dayKey) {
  return getScheduleSegments(teacher, dayKey).some((segment) => segment.type === "available" && segment.end - segment.start >= 30);
}

function getCurrentStatus(teacher) {
  const now = new Date();
  const todayKey = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"][now.getDay()];
  const currentMinute = now.getHours() * 60 + now.getMinutes();
  if (!todayKey || currentMinute < scheduleStart || currentMinute >= scheduleEnd) {
    return { label: "Away today", className: "away", availableNow: false };
  }

  const currentSegment = getScheduleSegments(teacher, todayKey)
    .find((segment) => currentMinute >= segment.start && currentMinute < segment.end);
  if (!currentSegment) return { label: "Away right now", className: "away", availableNow: false };
  if (currentSegment.type === "class") return { label: "In class", className: "busy", availableNow: false };
  if (currentSegment.type === "office") return { label: "Office hours now", className: "online", availableNow: true };
  return { label: "Available now", className: "online", availableNow: true };
}

function getDayAvailabilityLabel(teacher) {
  return hasAvailability(teacher, selectedDay) ? "Open today" : "Fully booked";
}

function getFilteredTeachers() {
  const query = searchInput.value.trim().toLowerCase();
  return teachers.filter((teacher) => {
    const searchableText = `${teacher.name} ${teacher.title} ${teacher.department} ${teacher.subject} ${teacher.courses}`.toLowerCase();
    const matchesQuery = !query || searchableText.includes(query);
    const matchesDepartment = departmentFilter.value === "all" || teacher.department === departmentFilter.value;
    const matchesAvailability = activeAvailabilityFilter === "all" || hasAvailability(teacher, selectedDay);
    return matchesQuery && matchesDepartment && matchesAvailability;
  });
}

function renderDepartments() {
  const departments = [...new Set(teachers.map((teacher) => teacher.department))].sort();
  departmentFilter.replaceChildren(new Option("All departments", "all"));
  departments.forEach((department) => departmentFilter.add(new Option(department, department)));
  document.querySelector("#department-total").textContent = String(departments.length);
}

function createTeacherCard(teacher) {
  const card = document.createElement("button");
  card.type = "button";
  card.className = `teacher-card${teacher.id === selectedTeacherId ? " selected" : ""}`;
  card.setAttribute("aria-pressed", String(teacher.id === selectedTeacherId));
  card.setAttribute("aria-label", `${teacher.name}, ${teacher.department}, ${getDayAvailabilityLabel(teacher)}`);

  const top = document.createElement("span");
  top.className = "teacher-card-top";
  const avatar = document.createElement("span");
  avatar.className = `teacher-avatar avatar-${teacher.color}`;
  avatar.textContent = teacher.initials;
  const status = document.createElement("span");
  status.className = `teacher-availability-badge ${hasAvailability(teacher, selectedDay) ? "badge-open" : "badge-full"}`;
  const statusDot = document.createElement("i");
  statusDot.setAttribute("aria-hidden", "true");
  status.append(statusDot, document.createTextNode(getDayAvailabilityLabel(teacher)));
  top.append(avatar, status);

  const name = document.createElement("strong");
  name.className = "teacher-card-name";
  name.textContent = teacher.name;
  const title = document.createElement("span");
  title.className = "teacher-card-title";
  title.textContent = teacher.title;
  const subject = document.createElement("span");
  subject.className = "teacher-subject";
  subject.textContent = teacher.subject;
  const footer = document.createElement("span");
  footer.className = "teacher-card-footer";
  footer.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20.5h16M6.5 20.5V8l5.5-4 5.5 4v12.5M9 10.5h1.5M14 10.5h1"/></svg>';
  const department = document.createElement("span");
  department.textContent = teacher.department;
  const arrow = document.createElement("span");
  arrow.className = "teacher-card-arrow";
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = "↗";
  footer.append(department, arrow);

  card.append(top, name, title, subject, footer);
  card.addEventListener("click", () => {
    selectedTeacherId = teacher.id;
    render();
  });
  return card;
}

function renderTeacherCards() {
  const filteredTeachers = getFilteredTeachers();
  teacherGrid.replaceChildren(...filteredTeachers.map(createTeacherCard));
  document.querySelector("#teacher-empty").hidden = filteredTeachers.length > 0;
  document.querySelector("#faculty-result-label").textContent = `${filteredTeachers.length} ${filteredTeachers.length === 1 ? "teacher" : "teachers"} · Meet the people behind your classes`;
  document.querySelector("#everyone-count").textContent = String(teachers.length);
  document.querySelector("#available-day-count").textContent = String(teachers.filter((teacher) => hasAvailability(teacher, selectedDay)).length);
}

function renderSelectedTeacher() {
  const teacher = teachers.find((item) => item.id === selectedTeacherId) || teachers[0];
  const currentStatus = getCurrentStatus(teacher);
  const profile = document.querySelector("#selected-teacher");
  profile.replaceChildren();

  const top = document.createElement("div");
  top.className = "selected-teacher-top";
  const avatar = document.createElement("span");
  avatar.className = `teacher-avatar teacher-avatar-large avatar-${teacher.color}`;
  avatar.textContent = teacher.initials;
  const identity = document.createElement("div");
  identity.className = "selected-teacher-identity";
  const name = document.createElement("h3");
  name.textContent = teacher.name;
  const title = document.createElement("span");
  title.textContent = teacher.title;
  identity.append(name, title);
  top.append(avatar, identity);

  const status = document.createElement("span");
  status.className = `current-status status-${currentStatus.className}`;
  const statusDot = document.createElement("i");
  statusDot.setAttribute("aria-hidden", "true");
  status.append(statusDot, document.createTextNode(currentStatus.label));

  const department = document.createElement("span");
  department.className = "teacher-department-tag";
  department.textContent = teacher.department;

  const biography = document.createElement("p");
  biography.className = "teacher-bio";
  biography.textContent = teacher.bio;

  const metadata = document.createElement("div");
  metadata.className = "teacher-metadata";
  [
    ["Course", teacher.courses],
    ["Office", teacher.office],
    ["Email", teacher.email],
  ].forEach(([label, value]) => {
    const row = document.createElement("div");
    row.className = "teacher-meta-row";
    const key = document.createElement("span");
    key.textContent = label;
    const detail = document.createElement("strong");
    detail.textContent = value;
    row.append(key, detail);
    metadata.append(row);
  });
  profile.append(top, status, department, biography, metadata);

  const contact = document.querySelector("#teacher-contact");
  contact.href = `mailto:${teacher.email}?subject=${encodeURIComponent(`Meeting request for ${teacher.subject}`)}`;
  contact.setAttribute("aria-label", `Email ${teacher.name}`);
}

function getWeekDates() {
  const today = new Date();
  const monday = new Date(today);
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  return days.map((day, index) => {
    const date = new Date(monday);
    date.setDate(monday.getDate() + index);
    return { ...day, date };
  });
}

function renderWeek() {
  const today = new Date();
  const weekdays = getWeekDates();
  const week = document.querySelector("#teacher-week");
  week.replaceChildren();
  weekdays.forEach((day) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `teacher-week-day${day.key === selectedDay ? " selected" : ""}${day.date.toDateString() === today.toDateString() ? " today" : ""}`;
    button.setAttribute("aria-pressed", String(day.key === selectedDay));
    if (day.date.toDateString() === today.toDateString()) button.setAttribute("aria-current", "date");
    const label = document.createElement("span");
    label.textContent = day.label;
    const date = document.createElement("strong");
    date.textContent = String(day.date.getDate());
    button.append(label, date);
    button.addEventListener("click", () => {
      selectedDay = day.key;
      render();
    });
    week.append(button);
  });

  const selectedDate = weekdays.find((day) => day.key === selectedDay)?.date;
  document.querySelector("#selected-day-label").textContent = selectedDate
    ? new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(selectedDate)
    : "";
}

function renderTimeline() {
  const teacher = teachers.find((item) => item.id === selectedTeacherId) || teachers[0];
  const selectedDayInfo = days.find((day) => day.key === selectedDay);
  const segments = getScheduleSegments(teacher, selectedDay);
  const timeline = document.querySelector("#availability-timeline");
  timeline.replaceChildren();
  document.querySelector("#schedule-day-title").textContent = `${selectedDayInfo.label}'s schedule`;

  if (!segments.length) {
    const empty = document.createElement("p");
    empty.className = "timeline-empty";
    empty.textContent = "No scheduled availability for this day.";
    timeline.append(empty);
    return;
  }

  segments.forEach((segment) => {
    const row = document.createElement("div");
    row.className = `timeline-row timeline-${segment.type}`;
    const time = document.createElement("span");
    time.className = "timeline-time";
    time.textContent = formatTime(segment.start);
    const marker = document.createElement("span");
    marker.className = "timeline-marker";
    marker.setAttribute("aria-hidden", "true");
    const details = document.createElement("span");
    details.className = "timeline-details";
    const title = document.createElement("strong");
    title.textContent = segment.title;
    const location = document.createElement("span");
    location.textContent = segment.location;
    details.append(title, location);
    const until = document.createElement("span");
    until.className = "timeline-until";
    until.textContent = formatTime(segment.end);
    row.append(time, marker, details, until);
    timeline.append(row);
  });
}

function renderStats() {
  const nowCount = teachers.filter((teacher) => getCurrentStatus(teacher).availableNow).length;
  document.querySelector("#teacher-total").textContent = String(teachers.length);
  document.querySelector("#available-now-count").textContent = String(nowCount);
  document.querySelector("#available-progress").style.width = `${(nowCount / teachers.length) * 100}%`;
  document.querySelector("#office-hours-total").textContent = String(teachers.reduce((total, teacher) => total + Object.values(teacher.schedule).reduce((dayTotal, events) => dayTotal + events.filter((event) => event[2] === "office").length, 0), 0));
}

function render() {
  renderStats();
  renderWeek();
  renderTeacherCards();
  renderSelectedTeacher();
  renderTimeline();
}

departmentFilter.addEventListener("change", renderTeacherCards);
searchInput.addEventListener("input", renderTeacherCards);
availabilityFilters.forEach((button) => {
  button.addEventListener("click", () => {
    activeAvailabilityFilter = button.dataset.availabilityFilter;
    availabilityFilters.forEach((filterButton) => {
      filterButton.classList.toggle("active", filterButton === button);
    });
    renderTeacherCards();
  });
});

document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchInput.focus();
  }
});

renderDepartments();
render();
