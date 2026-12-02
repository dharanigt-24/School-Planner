document.documentElement.classList.add("js");

const days = [
  { key: "mon", label: "Monday", short: "Mon" },
  { key: "tue", label: "Tuesday", short: "Tue" },
  { key: "wed", label: "Wednesday", short: "Wed" },
  { key: "thu", label: "Thursday", short: "Thu" },
  { key: "fri", label: "Friday", short: "Fri" },
  { key: "sat", label: "Saturday", short: "Sat" },
  { key: "sun", label: "Sunday", short: "Sun" },
];

const scheduleItems = [
  { id: "psy-101", code: "PSY 101", name: "Introduction to Psychology", days: ["mon", "wed"], start: "09:00", end: "10:15", location: "North Hall · Room 204", contact: "Dr. Sarah Chen", type: "class" },
  { id: "math-202", code: "MATH 202", name: "Calculus II", days: ["tue", "thu"], start: "10:30", end: "11:45", location: "Science Hall · Room 312", contact: "Prof. Marcus Lee", type: "class" },
  { id: "env-110", code: "ENV 110", name: "Environmental Science", days: ["mon", "wed"], start: "13:00", end: "14:15", location: "North Hall · Room 108", contact: "Dr. Emily Park", type: "class" },
  { id: "eng-215", code: "ENG 215", name: "Creative Writing Workshop", days: ["tue", "thu"], start: "14:30", end: "15:45", location: "Arts Building · Room 06", contact: "Ms. Olivia Brooks", type: "class" },
  { id: "psychology-group", code: "STUDY GROUP", name: "Psychology Peer Review", days: ["mon"], start: "16:30", end: "17:30", location: "North Hall · Room 210", contact: "Student-led", type: "study" },
  { id: "calculus-group", code: "STUDY GROUP", name: "Calculus Study Circle", days: ["tue"], start: "16:00", end: "17:00", location: "Willow Library · Study Room 2", contact: "Student-led", type: "study" },
  { id: "biology-group", code: "STUDY GROUP", name: "Bio Lab Study Buddies", days: ["wed"], start: "15:30", end: "16:30", location: "Science Center · Commons", contact: "Student-led", type: "study" },
  { id: "writing-group", code: "STUDY GROUP", name: "The Draft Room", days: ["thu"], start: "16:00", end: "17:00", location: "Arts Building · Studio 3", contact: "Student-led", type: "study" },
  { id: "climate-group", code: "STUDY GROUP", name: "Campus Climate Collective", days: ["fri"], start: "13:00", end: "14:00", location: "Science Center · Green Lab", contact: "Student-led", type: "study" },
];

const dayStart = 8 * 60;
const dayEnd = 18 * 60;
const grid = document.querySelector("#timetable-grid");
const details = document.querySelector("#event-details");
const weekRange = document.querySelector("#week-range");
const today = new Date();
const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
const currentMonday = new Date(todayStart);
currentMonday.setDate(todayStart.getDate() - ((todayStart.getDay() + 6) % 7));
let weekStart = new Date(currentMonday);
let selectedOccurrenceId = "psy-101-mon";

function toMinutes(value) {
  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
}

function formatTime(value) {
  const [hours, minutes] = value.split(":").map(Number);
  const suffix = hours >= 12 ? "PM" : "AM";
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${suffix}`;
}

function addDays(date, count) {
  const result = new Date(date);
  result.setDate(result.getDate() + count);
  return result;
}

function formatWeekRange(start, end) {
  const startLabel = new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(start);
  const endLabel = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(end);
  return `${startLabel} – ${endLabel}`;
}

function createTimeAxis() {
  const axis = document.createElement("div");
  axis.className = "timetable-time-axis";
  axis.setAttribute("aria-label", "Time of day");
  for (let hour = 8; hour <= 18; hour += 1) {
    const label = document.createElement("span");
    label.className = "timetable-time-label";
    label.style.setProperty("--time-offset", String(hour - 8));
    label.textContent = `${String(hour % 12 || 12).padStart(2, "0")}:00 ${hour < 12 ? "AM" : "PM"}`;
    axis.append(label);
  }
  return axis;
}

function createDayHeader(day, date, index) {
  const heading = document.createElement("div");
  heading.className = "timetable-day-heading";
  heading.style.gridColumn = String(index + 2);
  heading.setAttribute("role", "group");
  heading.setAttribute("aria-label", `${day.label}, ${new Intl.DateTimeFormat("en", { month: "long", day: "numeric" }).format(date)}`);
  if (index > 4) heading.classList.add("weekend");
  if (date.toDateString() === todayStart.toDateString()) {
    heading.classList.add("today");
    heading.setAttribute("aria-current", "date");
  }

  const dayLabel = document.createElement("span");
  dayLabel.textContent = day.short;
  const dateLabel = document.createElement("strong");
  dateLabel.textContent = String(date.getDate());
  heading.append(dayLabel, dateLabel);
  return heading;
}

function createEventButton(item, day, date) {
  const occurrenceId = `${item.id}-${day.key}`;
  const button = document.createElement("button");
  button.type = "button";
  button.className = `timetable-event event-${item.type}`;
  button.setAttribute("aria-pressed", String(occurrenceId === selectedOccurrenceId));
  button.setAttribute("aria-label", `${item.name}, ${day.label} ${new Intl.DateTimeFormat("en", { month: "long", day: "numeric" }).format(date)}, ${formatTime(item.start)} to ${formatTime(item.end)}, ${item.location}`);
  button.dataset.occurrence = occurrenceId;
  button.style.top = `${toMinutes(item.start) - dayStart}px`;
  button.style.height = `${toMinutes(item.end) - toMinutes(item.start)}px`;

  const code = document.createElement("span");
  code.className = "timetable-event-code";
  code.textContent = item.code;
  const name = document.createElement("span");
  name.className = "timetable-event-name";
  name.textContent = item.name;
  const time = document.createElement("span");
  time.className = "timetable-event-time";
  time.textContent = `${formatTime(item.start)} – ${formatTime(item.end)}`;
  button.append(code, name, time);
  button.addEventListener("click", () => {
    selectedOccurrenceId = occurrenceId;
    grid.querySelectorAll(".timetable-event").forEach((eventButton) => {
      eventButton.setAttribute("aria-pressed", String(eventButton.dataset.occurrence === selectedOccurrenceId));
    });
    renderEventDetails();
  });
  return button;
}

function renderEventDetails() {
  details.replaceChildren();
  const occurrenceId = selectedOccurrenceId;
  const day = days.find((entry) => occurrenceId.endsWith(`-${entry.key}`));
  const item = scheduleItems.find((entry) => occurrenceId.startsWith(`${entry.id}-`) && entry.days.includes(day?.key));
  if (!day || !item) {
    const empty = document.createElement("p");
    empty.className = "timetable-detail-empty";
    empty.textContent = "Select a class or study group to see its details.";
    details.append(empty);
    return;
  }

  const date = addDays(weekStart, days.indexOf(day));
  const heading = document.createElement("div");
  heading.className = "event-detail-heading";
  const mark = document.createElement("span");
  mark.className = `event-detail-mark ${item.type === "class" ? "class-mark" : "study-mark"}`;
  mark.textContent = item.type === "class" ? item.code.split(/\s+/)[0] : "STUDY";
  mark.setAttribute("aria-hidden", "true");
  const headingCopy = document.createElement("div");
  const kind = document.createElement("p");
  kind.className = "event-detail-kind";
  kind.textContent = item.type === "class" ? "CLASS" : "STUDY GROUP";
  const title = document.createElement("h2");
  title.textContent = item.name;
  const code = document.createElement("p");
  code.className = "event-detail-code";
  code.textContent = item.code;
  headingCopy.append(kind, title, code);
  heading.append(mark, headingCopy);

  const dateItem = document.createElement("div");
  dateItem.className = "event-detail-item";
  const dateLabel = document.createElement("span");
  dateLabel.textContent = "When";
  const dateValue = document.createElement("strong");
  dateValue.textContent = `${day.label}, ${new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(date)} · ${formatTime(item.start)} – ${formatTime(item.end)}`;
  dateItem.append(dateLabel, dateValue);

  const locationItem = document.createElement("div");
  locationItem.className = "event-detail-item";
  const locationLabel = document.createElement("span");
  locationLabel.textContent = "Where";
  const locationValue = document.createElement("strong");
  locationValue.textContent = item.location;
  locationItem.append(locationLabel, locationValue);

  const contactItem = document.createElement("div");
  contactItem.className = "event-detail-item";
  const contactLabel = document.createElement("span");
  contactLabel.textContent = item.type === "class" ? "Instructor" : "Hosted by";
  const contactValue = document.createElement("strong");
  contactValue.textContent = item.contact;
  contactItem.append(contactLabel, contactValue);
  details.append(heading, dateItem, locationItem, contactItem);
}

function renderTimetable() {
  grid.replaceChildren();
  const endOfWeek = addDays(weekStart, 6);
  weekRange.textContent = formatWeekRange(weekStart, endOfWeek);
  grid.setAttribute("aria-label", `Weekly timetable, ${formatWeekRange(weekStart, endOfWeek)}`);

  const corner = document.createElement("div");
  corner.className = "timetable-corner";
  corner.textContent = "Time";
  grid.append(corner);
  days.forEach((day, index) => {
    grid.append(createDayHeader(day, addDays(weekStart, index), index));
  });
  grid.append(createTimeAxis());

  days.forEach((day, index) => {
    const date = addDays(weekStart, index);
    const column = document.createElement("div");
    column.className = `timetable-day-column${index > 4 ? " weekend" : ""}`;
    column.style.gridColumn = String(index + 2);
    column.setAttribute("role", "group");
    column.setAttribute("aria-label", `${day.label}, ${new Intl.DateTimeFormat("en", { month: "long", day: "numeric" }).format(date)}`);
    const dayItems = scheduleItems.filter((item) => item.days.includes(day.key));
    if (dayItems.length === 0) {
      const emptyLabel = document.createElement("span");
      emptyLabel.className = "empty-day-label";
      emptyLabel.textContent = "No events";
      column.append(emptyLabel);
    }
    dayItems.forEach((item) => {
      column.append(createEventButton(item, day, date));
    });
    grid.append(column);
  });
  renderEventDetails();
}

function renderSummary() {
  const classes = scheduleItems.filter((item) => item.type === "class");
  const studyGroups = scheduleItems.filter((item) => item.type === "study");
  const courseCount = new Set(classes.map((item) => item.code)).size;
  const classMinutes = classes.reduce((total, item) => total + (toMinutes(item.end) - toMinutes(item.start)) * item.days.length, 0);
  document.querySelector("#course-count").textContent = String(courseCount);
  document.querySelector("#class-hours").textContent = String(Math.round(classMinutes / 60));
  document.querySelector("#study-meeting-count").textContent = String(studyGroups.reduce((total, item) => total + item.days.length, 0));
  document.querySelector("#meeting-count").textContent = String(scheduleItems.reduce((total, item) => total + item.days.length, 0));
}

document.querySelector("#previous-week").addEventListener("click", () => {
  weekStart = addDays(weekStart, -7);
  renderTimetable();
});

document.querySelector("#next-week").addEventListener("click", () => {
  weekStart = addDays(weekStart, 7);
  renderTimetable();
});

document.querySelector("#current-week").addEventListener("click", () => {
  weekStart = new Date(currentMonday);
  renderTimetable();
});

renderSummary();
renderTimetable();
