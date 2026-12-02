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

const initialScheduleItems = [
  { id: "psy-101", code: "PSY 101", name: "Introduction to Psychology", days: ["mon", "wed"], start: "09:00", end: "10:15", location: "North Hall · Room 204", contact: "Dr. Sarah Chen", teacherId: "sarah-chen", type: "class" },
  { id: "math-202", code: "MATH 202", name: "Calculus II", days: ["tue", "thu"], start: "10:30", end: "11:45", location: "Science Hall · Room 312", contact: "Prof. Marcus Lee", teacherId: "marcus-lee", type: "class" },
  { id: "env-110", code: "ENV 110", name: "Environmental Science", days: ["mon", "wed"], start: "13:00", end: "14:15", location: "North Hall · Room 108", contact: "Dr. Emily Park", teacherId: "emily-park", type: "class" },
  { id: "eng-215", code: "ENG 215", name: "Creative Writing Workshop", days: ["tue", "thu"], start: "14:30", end: "15:45", location: "Arts Building · Room 06", contact: "Ms. Olivia Brooks", teacherId: "olivia-brooks", type: "class" },
  { id: "psychology-group", code: "STUDY GROUP", name: "Psychology Peer Review", days: ["mon"], start: "16:30", end: "17:30", location: "North Hall · Room 210", contact: "Student-led", type: "study" },
  { id: "calculus-group", code: "STUDY GROUP", name: "Calculus Study Circle", days: ["tue"], start: "16:00", end: "17:00", location: "Willow Library · Study Room 2", contact: "Student-led", type: "study" },
  { id: "biology-group", code: "STUDY GROUP", name: "Bio Lab Study Buddies", days: ["wed"], start: "15:30", end: "16:30", location: "Science Center · Commons", contact: "Student-led", type: "study" },
  { id: "writing-group", code: "STUDY GROUP", name: "The Draft Room", days: ["thu"], start: "16:00", end: "17:00", location: "Arts Building · Studio 3", contact: "Student-led", type: "study" },
  { id: "climate-group", code: "STUDY GROUP", name: "Campus Climate Collective", days: ["fri"], start: "13:00", end: "14:00", location: "Science Center · Green Lab", contact: "Student-led", type: "study" },
];
const teacherOptions = [
  { id: "sarah-chen", name: "Dr. Sarah Chen" },
  { id: "marcus-lee", name: "Prof. Marcus Lee" },
  { id: "emily-park", name: "Dr. Emily Park" },
  { id: "olivia-brooks", name: "Ms. Olivia Brooks" },
  { id: "daniel-kim", name: "Dr. Daniel Kim" },
  { id: "aisha-patel", name: "Dr. Aisha Patel" },
];

const dayStart = 8 * 60;
const dayEnd = 18 * 60;
const subjectStorageKey = "campus-subjects-v1";
const teacherSchedules = window.CAMPUS_TEACHER_SCHEDULES;
const teacherRules = window.CAMPUS_TEACHER_RULES;
const grid = document.querySelector("#timetable-grid");
const details = document.querySelector("#event-details");
const weekRange = document.querySelector("#week-range");
const previousPeriodButton = document.querySelector("#previous-week");
const nextPeriodButton = document.querySelector("#next-week");
const dailyViewButton = document.querySelector("#daily-view");
const weeklyViewButton = document.querySelector("#weekly-view");
const feedback = document.querySelector("#timetable-feedback");
const teacherConflictsRegion = document.querySelector("#teacher-conflicts");
const teacherConflictTitle = document.querySelector("#teacher-conflicts-title");
const teacherConflictList = document.querySelector("#teacher-conflict-list");
const classroomConflictsRegion = document.querySelector("#classroom-conflicts");
const classroomConflictTitle = document.querySelector("#classroom-conflicts-title");
const classroomConflictList = document.querySelector("#classroom-conflict-list");
const subjectPeriodConflictsRegion = document.querySelector("#subject-period-conflicts");
const subjectPeriodConflictTitle = document.querySelector("#subject-period-conflicts-title");
const subjectPeriodConflictList = document.querySelector("#subject-period-conflict-list");
const generationDialog = document.querySelector("#timetable-generation-dialog");
const generationSummary = document.querySelector("#generation-summary");
const generationPreviewList = document.querySelector("#generation-preview-list");
const generationError = document.querySelector("#generation-error");
const meetingDialog = document.querySelector("#meeting-dialog");
const meetingForm = document.querySelector("#meeting-form");
const meetingFormError = document.querySelector("#meeting-form-error");
const meetingDeleteDialog = document.querySelector("#meeting-delete-dialog");
const meetingDeleteName = document.querySelector("#meeting-delete-name");
const today = new Date();
const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
const currentMonday = new Date(todayStart);
currentMonday.setDate(todayStart.getDate() - ((todayStart.getDay() + 6) % 7));
const storageKey = "campus-weekly-timetable-v1";
let weekStart = new Date(currentMonday);
let selectedDate = new Date(todayStart);
let timetableView = "week";
let selectedOccurrenceId = null;
let scheduleItems = initialScheduleItems.map((item) => ({ ...item, days: [...item.days] }));
let scheduleOverrides = [];
let weeklyPlacements = [];
let pointerDrag = null;
let subjectPeriodRestrictions = new Map();
let subjectPeriodRulesAvailable = true;
let pendingWeeklyPlacements = null;
let editingMeetingId = null;
let deletingMeetingId = null;
let meetingIdSequence = 0;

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

function getMonday(date) {
  const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  result.setDate(result.getDate() - ((result.getDay() + 6) % 7));
  return result;
}

function formatDateKey(date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function formatClock(totalMinutes) {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

function getOccurrenceId(item, date) {
  return `${item.id}@${formatDateKey(date)}`;
}

function isValidScheduleItem(item) {
  const validTime = (value) => typeof value === "string" && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)
    && toMinutes(value) >= dayStart && toMinutes(value) <= dayEnd && toMinutes(value) % 15 === 0;
  return item && typeof item.id === "string" && /^[a-z0-9-]+$/i.test(item.id)
    && typeof item.code === "string" && item.code.trim().length > 0 && item.code.length <= 30
    && typeof item.name === "string" && item.name.trim().length > 0 && item.name.length <= 100
    && Array.isArray(item.days) && item.days.length > 0
    && item.days.every((key) => days.some((day) => day.key === key))
    && new Set(item.days).size === item.days.length
    && validTime(item.start) && validTime(item.end) && toMinutes(item.start) < toMinutes(item.end)
    && typeof item.location === "string" && item.location.trim().length > 0 && item.location.length <= 100
    && typeof item.contact === "string" && item.contact.trim().length > 0 && item.contact.length <= 100
    && (item.type === "study" || (item.type === "class" && typeof item.teacherId === "string"
      && Object.prototype.hasOwnProperty.call(teacherSchedules, item.teacherId)));
}

function isValidScheduleItems(items) {
  return Array.isArray(items) && items.every(isValidScheduleItem)
    && new Set(items.map((item) => item.id)).size === items.length;
}

function isValidOverride(override) {
  return isValidOverrideForItems(override, scheduleItems);
}

function isValidOverrideForItems(override, items) {
  if (!override || typeof override.occurrenceId !== "string" || typeof override.day !== "string"
    || !days.some((day) => day.key === override.day) || typeof override.start !== "string") return false;
  const separator = override.occurrenceId.lastIndexOf("@");
  if (separator <= 0) return false;
  const itemId = override.occurrenceId.slice(0, separator);
  const dateKey = override.occurrenceId.slice(separator + 1);
  const item = items.find((entry) => entry.id === itemId);
  if (!item || !/^\d{4}-\d{2}-\d{2}$/.test(dateKey) || !/^\d{2}:\d{2}$/.test(override.start)) return false;
  const [year, month, dayOfMonth] = dateKey.split("-").map(Number);
  const sourceDate = new Date(year, month - 1, dayOfMonth);
  if (formatDateKey(sourceDate) !== dateKey) return false;
  const originalDay = days[(sourceDate.getDay() + 6) % 7];
  if (!item.days.includes(originalDay.key)) return false;
  const start = toMinutes(override.start);
  const duration = toMinutes(item.end) - toMinutes(item.start);
  return start >= dayStart && start + duration <= dayEnd;
}

function isValidWeeklyPlacement(placement) {
  if (!placement || typeof placement.itemId !== "string" || typeof placement.sourceDayKey !== "string"
    || typeof placement.day !== "string" || typeof placement.start !== "string") return false;
  const item = scheduleItems.find((entry) => entry.id === placement.itemId && entry.type === "class");
  if (!item || !item.days.includes(placement.sourceDayKey) || !days.some((day) => day.key === placement.day)
    || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(placement.start)) return false;
  const start = toMinutes(placement.start);
  const duration = toMinutes(item.end) - toMinutes(item.start);
  return start >= dayStart && start % 15 === 0 && start + duration <= dayEnd;
}

function getWeeklyPlacement(itemId, sourceDayKey) {
  return weeklyPlacements.find((placement) => placement.itemId === itemId && placement.sourceDayKey === sourceDayKey);
}

function showScheduleFeedback(message, type) {
  feedback.textContent = message;
  feedback.className = `timetable-feedback feedback-${type}`;
  feedback.hidden = false;
}

function getTeacherCalendarEvents(teacherId, occurrences, movingOccurrence) {
  const schedule = teacherSchedules[teacherId];
  if (!schedule) return null;

  const events = [];
  Object.entries(schedule).forEach(([dayKey, dayEvents]) => {
    dayEvents.forEach(([start, end, type, title]) => {
      if (type === "class") {
        const representedByTimetable = occurrences.some((entry) => entry.id !== movingOccurrence.id
          && entry.item.teacherId === teacherId && entry.dayKey === dayKey && entry.item.name === title);
        const representsMovingOccurrence = dayKey === movingOccurrence.sourceDayKey && title === movingOccurrence.item.name;
        if (representedByTimetable || representsMovingOccurrence) return;
      }
      events.push({ dayKey, start: toMinutes(start), end: toMinutes(end), type, title });
    });
  });
  occurrences.forEach((entry) => {
    if (entry.id === movingOccurrence.id || entry.item.teacherId !== teacherId) return;
    events.push({
      dayKey: entry.dayKey,
      start: toMinutes(entry.start),
      end: toMinutes(entry.end),
      type: "class",
      title: entry.item.name,
    });
  });
  return events;
}

function getTeacherRuleViolation(occurrence, occurrences, targetDayKey, start, end) {
  const teacherId = occurrence.item.teacherId;
  if (!teacherId) return null;
  const calendarEvents = getTeacherCalendarEvents(teacherId, occurrences, occurrence);
  if (!calendarEvents) return `Scheduling rules are unavailable for ${occurrence.item.contact}.`;
  if (!teacherRules.allowedDays.includes(targetDayKey)) {
    return `${occurrence.item.contact} can only be scheduled Monday through Friday.`;
  }
  if (start < toMinutes(teacherRules.workStart) || end > toMinutes(teacherRules.workEnd)) {
    return `Teacher schedules are limited to ${formatTime(teacherRules.workStart)}–${formatTime(teacherRules.workEnd)}.`;
  }

  const sameDayEvents = calendarEvents.filter((event) => event.dayKey === targetDayKey);
  for (const event of sameDayEvents) {
    const overlaps = start < event.end && end > event.start;
    if (overlaps) {
      return `${occurrence.item.contact} is already scheduled for ${event.title} (${formatTime(formatClock(event.start))}–${formatTime(formatClock(event.end))}).`;
    }
    if (event.type === "class") {
      const gap = end <= event.start ? event.start - end : start - event.end;
      if (gap < teacherRules.minimumClassBreakMinutes) {
        return `Leave at least ${teacherRules.minimumClassBreakMinutes} minutes between ${occurrence.item.contact}'s classes.`;
      }
    }
  }

  const dailyTeachingMinutes = sameDayEvents
    .filter((event) => event.type === "class")
    .reduce((total, event) => total + event.end - event.start, end - start);
  if (dailyTeachingMinutes > teacherRules.maxDailyTeachingMinutes) {
    return `${occurrence.item.contact} would exceed the ${teacherRules.maxDailyTeachingMinutes / 60}-hour daily teaching limit.`;
  }
  const weeklyTeachingMinutes = calendarEvents
    .filter((event) => event.type === "class")
    .reduce((total, event) => total + event.end - event.start, end - start);
  if (weeklyTeachingMinutes > teacherRules.maxWeeklyTeachingMinutes) {
    return `${occurrence.item.contact} would exceed the ${teacherRules.maxWeeklyTeachingMinutes / 60}-hour weekly teaching limit.`;
  }
  return null;
}

function addTeacherConflict(conflicts, teacherId, dayKey, first, second, occurrenceIds) {
  const teacherName = scheduleItems.find((item) => item.teacherId === teacherId)?.contact || teacherId;
  const day = days.find((entry) => entry.key === dayKey);
  conflicts.push({
    type: "teacher",
    teacherId,
    dayKey,
    start: Math.min(first.start, second.start),
    end: Math.max(first.end, second.end),
    occurrenceIds,
    message: `${teacherName} · ${day.label}: ${first.title} (${formatTime(formatClock(first.start))}–${formatTime(formatClock(first.end))}) overlaps ${second.title} (${formatTime(formatClock(second.start))}–${formatTime(formatClock(second.end))}).`,
  });
}

function findTeacherConflicts(occurrences) {
  const conflicts = [];
  occurrences.forEach((occurrence) => {
    const teacherId = occurrence.item.teacherId;
    if (!teacherId) return;
    const schedule = teacherSchedules[teacherId];
    (schedule?.[occurrence.dayKey] || []).forEach(([start, end, , title]) => {
      const eventStart = toMinutes(start);
      const eventEnd = toMinutes(end);
      if (title === occurrence.item.name && eventStart === toMinutes(occurrence.start) && eventEnd === toMinutes(occurrence.end)) return;
      if (toMinutes(occurrence.start) < eventEnd && toMinutes(occurrence.end) > eventStart) {
        addTeacherConflict(conflicts, teacherId, occurrence.dayKey, {
          title: occurrence.item.name,
          start: toMinutes(occurrence.start),
          end: toMinutes(occurrence.end),
        }, { title, start: eventStart, end: eventEnd }, [occurrence.id]);
      }
    });
  });

  occurrences.forEach((first, index) => {
    if (!first.item.teacherId || first.item.type !== "class") return;
    occurrences.slice(index + 1).forEach((second) => {
      if (second.item.teacherId !== first.item.teacherId || second.item.type !== "class" || second.dayKey !== first.dayKey) return;
      if (toMinutes(first.start) < toMinutes(second.end) && toMinutes(first.end) > toMinutes(second.start)) {
        addTeacherConflict(conflicts, first.item.teacherId, first.dayKey, {
          title: first.item.name,
          start: toMinutes(first.start),
          end: toMinutes(first.end),
        }, {
          title: second.item.name,
          start: toMinutes(second.start),
          end: toMinutes(second.end),
        }, [first.id, second.id]);
      }
    });
  });

  return conflicts.sort((first, second) => days.findIndex((day) => day.key === first.dayKey)
    - days.findIndex((day) => day.key === second.dayKey) || first.start - second.start);
}

function renderTeacherConflicts(conflicts) {
  teacherConflictsRegion.hidden = conflicts.length === 0;
  teacherConflictTitle.textContent = `${conflicts.length} teacher scheduling ${conflicts.length === 1 ? "conflict" : "conflicts"} detected`;
  teacherConflictList.replaceChildren(...conflicts.map((conflict) => {
    const item = document.createElement("li");
    item.textContent = conflict.message;
    return item;
  }));
}

function renderClassroomConflicts(conflicts) {
  classroomConflictsRegion.hidden = conflicts.length === 0;
  classroomConflictTitle.textContent = `${conflicts.length} classroom double-booking ${conflicts.length === 1 ? "conflict" : "conflicts"} detected`;
  classroomConflictList.replaceChildren(...conflicts.map((conflict) => {
    const item = document.createElement("li");
    item.textContent = conflict.message;
    return item;
  }));
}

function renderSubjectPeriodConflicts(conflicts) {
  subjectPeriodConflictsRegion.hidden = conflicts.length === 0;
  subjectPeriodConflictTitle.textContent = `${conflicts.length} subject period restriction ${conflicts.length === 1 ? "violation" : "violations"} detected`;
  subjectPeriodConflictList.replaceChildren(...conflicts.map((conflict) => {
    const item = document.createElement("li");
    item.textContent = conflict.message;
    return item;
  }));
}

function normalizeRoomLabel(location) {
  return location.trim().replace(/\s+/g, " ").toLowerCase();
}

function findClassroomConflicts(occurrences) {
  const conflicts = [];
  occurrences.forEach((first, index) => {
    const roomLabel = normalizeRoomLabel(first.item.location);
    if (!roomLabel) return;
    occurrences.slice(index + 1).forEach((second) => {
      if (first.dayKey !== second.dayKey || normalizeRoomLabel(second.item.location) !== roomLabel) return;
      const firstStart = toMinutes(first.start);
      const firstEnd = toMinutes(first.end);
      const secondStart = toMinutes(second.start);
      const secondEnd = toMinutes(second.end);
      if (firstStart >= secondEnd || firstEnd <= secondStart) return;
      const day = days.find((entry) => entry.key === first.dayKey);
      conflicts.push({
        type: "classroom",
        roomLabel,
        dayKey: first.dayKey,
        start: Math.min(firstStart, secondStart),
        end: Math.max(firstEnd, secondEnd),
        occurrenceIds: [first.id, second.id],
        message: `Room ${first.item.location} · ${day.label}: ${first.item.name} (${formatTime(first.start)}–${formatTime(first.end)}) overlaps ${second.item.name} (${formatTime(second.start)}–${formatTime(second.end)}).`,
      });
    });
  });
  return conflicts.sort((first, second) => days.findIndex((day) => day.key === first.dayKey)
    - days.findIndex((day) => day.key === second.dayKey) || first.start - second.start);
}

function getRoomConflict(occurrence, occurrences, targetDayKey, start, end) {
  const roomLabel = normalizeRoomLabel(occurrence.item.location);
  return occurrences.find((entry) => entry.id !== occurrence.id && entry.dayKey === targetDayKey
    && normalizeRoomLabel(entry.item.location) === roomLabel
    && start < toMinutes(entry.end) && end > toMinutes(entry.start));
}

function isValidSubjectPeriodRestriction(restriction) {
  const validTime = (value) => typeof value === "string" && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)
    && toMinutes(value) >= dayStart && toMinutes(value) <= dayEnd && toMinutes(value) % 15 === 0;
  return restriction && Array.isArray(restriction.days) && restriction.days.length > 0
    && restriction.days.every((key) => days.some((day) => day.key === key))
    && new Set(restriction.days).size === restriction.days.length
    && validTime(restriction.start) && validTime(restriction.end)
    && toMinutes(restriction.start) < toMinutes(restriction.end);
}

function loadSubjectPeriodRestrictions() {
  subjectPeriodRulesAvailable = true;
  subjectPeriodRestrictions = new Map();
  let serialized;
  try {
    serialized = window.localStorage.getItem(subjectStorageKey);
  } catch (error) {
    console.error("Could not read subject period restrictions.", error);
    subjectPeriodRulesAvailable = false;
    showScheduleFeedback("Subject period restrictions could not be read. Rescheduling classes is unavailable.", "error");
    return;
  }
  if (!serialized) {
    subjectPeriodRestrictions = new Map();
    return;
  }

  let saved;
  try {
    saved = JSON.parse(serialized);
  } catch (error) {
    console.error("Saved subject data is not valid JSON.", error);
    subjectPeriodRulesAvailable = false;
    showScheduleFeedback("Subject period restrictions could not be loaded. Rescheduling classes is unavailable.", "error");
    return;
  }
  const valid = saved && saved.version === 1 && Array.isArray(saved.subjects)
    && saved.subjects.every((subject) => subject && typeof subject.code === "string" && subject.code.trim()
      && (subject.periodRestriction == null || isValidSubjectPeriodRestriction(subject.periodRestriction)))
    && new Set(saved.subjects.map((subject) => subject.code.trim().toLowerCase())).size === saved.subjects.length;
  if (!valid) {
    console.error("Saved subject period restrictions did not match the expected format.");
    subjectPeriodRulesAvailable = false;
    showScheduleFeedback("Saved subject period restrictions have an unsupported format. Rescheduling classes is unavailable.", "error");
    return;
  }
  subjectPeriodRestrictions = new Map(saved.subjects
    .filter((subject) => subject.periodRestriction)
    .map((subject) => [subject.code.trim().toLowerCase(), subject.periodRestriction]));
}

function getSubjectPeriodViolation(occurrence, targetDayKey, start, end) {
  if (occurrence.item.type !== "class") return null;
  if (!subjectPeriodRulesAvailable) return "Subject period restrictions could not be loaded; class rescheduling is unavailable.";
  const restriction = subjectPeriodRestrictions.get(occurrence.item.code.trim().toLowerCase());
  if (!restriction) return null;
  const allowedDays = restriction.days.map((key) => days.find((day) => day.key === key).label).join(", ");
  if (!restriction.days.includes(targetDayKey)) {
    return `${occurrence.item.code} is restricted to ${allowedDays}.`;
  }
  if (start < toMinutes(restriction.start) || end > toMinutes(restriction.end)) {
    return `${occurrence.item.code} is restricted to ${formatTime(restriction.start)}–${formatTime(restriction.end)}.`;
  }
  return null;
}

function findSubjectPeriodConflicts(occurrences) {
  const conflicts = [];
  occurrences.forEach((occurrence) => {
    const violation = getSubjectPeriodViolation(occurrence, occurrence.dayKey, toMinutes(occurrence.start), toMinutes(occurrence.end));
    if (!violation || !subjectPeriodRulesAvailable) return;
    const day = days.find((entry) => entry.key === occurrence.dayKey);
    conflicts.push({
      type: "subject",
      dayKey: occurrence.dayKey,
      start: toMinutes(occurrence.start),
      end: toMinutes(occurrence.end),
      occurrenceIds: [occurrence.id],
      message: `${occurrence.item.code} · ${day.label}: ${occurrence.item.name} (${formatTime(occurrence.start)}–${formatTime(occurrence.end)}) violates its subject period restriction. ${violation}`,
    });
  });
  return conflicts.sort((first, second) => days.findIndex((day) => day.key === first.dayKey)
    - days.findIndex((day) => day.key === second.dayKey) || first.start - second.start);
}

function loadScheduleOverrides() {
  scheduleItems = initialScheduleItems.map((item) => ({ ...item, days: [...item.days] }));
  scheduleOverrides = [];
  weeklyPlacements = [];
  let serialized;
  try {
    serialized = window.localStorage.getItem(storageKey);
  } catch (error) {
    console.error("Could not read timetable changes.", error);
    showScheduleFeedback("Your browser blocked timetable storage. Changes may not persist.", "error");
    return;
  }
  if (!serialized) return;

  let saved;
  try {
    saved = JSON.parse(serialized);
  } catch (error) {
    console.error("Saved timetable changes are not valid JSON.", error);
    showScheduleFeedback("Saved timetable changes could not be loaded. The sample schedule is shown instead.", "error");
    return;
  }
  const supportedVersion = saved && [1, 2, 3].includes(saved.version);
  const savedItems = saved?.version === 3 ? saved.scheduleItems : initialScheduleItems;
  if (!supportedVersion || !isValidScheduleItems(savedItems)) {
    console.error("Saved timetable definitions did not match the expected format.");
    showScheduleFeedback("Saved timetable definitions have an unsupported format. The sample schedule is shown instead.", "error");
    return;
  }
  scheduleItems = savedItems.map((item) => ({ ...item, days: [...item.days] }));
  const savedPlacements = saved.version >= 2 ? saved.weeklyPlacements : [];
  const valid = Array.isArray(saved.overrides) && saved.overrides.every(isValidOverride)
    && new Set(saved.overrides.map((override) => override.occurrenceId)).size === saved.overrides.length
    && Array.isArray(savedPlacements) && savedPlacements.every(isValidWeeklyPlacement)
    && new Set(savedPlacements.map((placement) => `${placement.itemId}:${placement.sourceDayKey}`)).size === savedPlacements.length;
  if (!valid) {
    console.error("Saved timetable changes did not match the expected format.");
    scheduleItems = initialScheduleItems.map((item) => ({ ...item, days: [...item.days] }));
    showScheduleFeedback("Saved timetable changes have an unsupported format. The sample schedule is shown instead.", "error");
    return;
  }
  scheduleOverrides = saved.overrides;
  weeklyPlacements = savedPlacements;
}

function persistScheduleState(nextOverrides, nextWeeklyPlacements, errorMessage, nextScheduleItems = scheduleItems) {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify({
      version: 3,
      overrides: nextOverrides,
      weeklyPlacements: nextWeeklyPlacements,
      scheduleItems: nextScheduleItems,
    }));
  } catch (error) {
    console.error("Could not save timetable changes.", error);
    showScheduleFeedback(errorMessage, "error");
    return false;
  }
  scheduleItems = nextScheduleItems;
  scheduleOverrides = nextOverrides;
  weeklyPlacements = nextWeeklyPlacements;
  return true;
}

function getRecurringOccurrences(items = scheduleItems, placements = weeklyPlacements) {
  return items.flatMap((item) => item.days.map((sourceDayKey) => {
    const sourceDayIndex = days.findIndex((day) => day.key === sourceDayKey);
    const sourceDate = addDays(weekStart, sourceDayIndex);
    const occurrenceId = getOccurrenceId(item, sourceDate);
    const weeklyPlacement = placements.find((entry) => entry.itemId === item.id && entry.sourceDayKey === sourceDayKey);
    const dayKey = weeklyPlacement?.day || sourceDayKey;
    const dayIndex = days.findIndex((day) => day.key === dayKey);
    const start = weeklyPlacement?.start || item.start;
    const duration = toMinutes(item.end) - toMinutes(item.start);
    return {
      id: occurrenceId,
      item,
      sourceDayKey,
      dayKey,
      date: addDays(weekStart, dayIndex),
      start,
      end: formatClock(toMinutes(start) + duration),
    };
  }));
}

function getWeekOccurrences() {
  return getRecurringOccurrences().map((occurrence) => {
    const override = scheduleOverrides.find((entry) => entry.occurrenceId === occurrence.id);
    if (!override) return occurrence;
    const dayIndex = days.findIndex((day) => day.key === override.day);
    const duration = toMinutes(occurrence.item.end) - toMinutes(occurrence.item.start);
    return {
      ...occurrence,
      dayKey: override.day,
      date: addDays(weekStart, dayIndex),
      start: override.start,
      end: formatClock(toMinutes(override.start) + duration),
    };
  });
}

function getVisibleOccurrences(occurrences = getWeekOccurrences()) {
  if (timetableView !== "day") return occurrences;
  const selectedDateKey = formatDateKey(selectedDate);
  return occurrences.filter((occurrence) => formatDateKey(occurrence.date) === selectedDateKey);
}

function getManualScheduleViolation(itemId, nextItems, nextPlacements) {
  const previousOccurrences = getRecurringOccurrences();
  const nextOccurrences = getRecurringOccurrences(nextItems, nextPlacements);
  const nextItemOccurrences = nextOccurrences.filter((occurrence) => occurrence.item.id === itemId);
  const teacherConflicts = findTeacherConflicts(nextOccurrences);
  const previousTeacherConflicts = findTeacherConflicts(previousOccurrences);
  const classroomConflicts = findClassroomConflicts(nextOccurrences);
  const previousClassroomConflicts = findClassroomConflicts(previousOccurrences);

  for (const occurrence of nextItemOccurrences) {
    const previous = previousOccurrences.find((entry) => entry.id === occurrence.id);
    const scheduleChanged = !previous || previous.dayKey !== occurrence.dayKey
      || previous.start !== occurrence.start || previous.end !== occurrence.end;
    const locationChanged = !previous
      || normalizeRoomLabel(previous.item.location) !== normalizeRoomLabel(occurrence.item.location);
    const codeChanged = !previous || previous.item.code.trim().toLowerCase() !== occurrence.item.code.trim().toLowerCase();
    const teacherChanged = !previous || previous.item.teacherId !== occurrence.item.teacherId;
    const nameChanged = !previous || previous.item.name !== occurrence.item.name;

    if (scheduleChanged || locationChanged) {
      const roomConflict = classroomConflicts.find((conflict) => conflict.occurrenceIds.includes(occurrence.id));
      if (roomConflict) {
        const alreadyExisted = previousClassroomConflicts.some((conflict) => conflict.dayKey === roomConflict.dayKey
          && conflict.start === roomConflict.start && conflict.end === roomConflict.end
          && conflict.roomLabel === roomConflict.roomLabel
          && conflict.occurrenceIds.slice().sort().join(":") === roomConflict.occurrenceIds.slice().sort().join(":"));
        if (!alreadyExisted) return roomConflict.message;
      }
    }

    if (scheduleChanged) {
      const overlap = nextOccurrences.find((entry) => entry.id !== occurrence.id && entry.dayKey === occurrence.dayKey
        && toMinutes(occurrence.start) < toMinutes(entry.end) && toMinutes(occurrence.end) > toMinutes(entry.start));
      if (overlap) {
        return `That time overlaps with ${overlap.item.name} (${formatTime(overlap.start)}–${formatTime(overlap.end)}).`;
      }
    }

    if (occurrence.item.type !== "class") continue;
    if (!subjectPeriodRulesAvailable && (scheduleChanged || codeChanged)) {
      return "Subject period restrictions could not be loaded; class scheduling is unavailable.";
    }
    if (scheduleChanged || codeChanged) {
      const subjectViolation = getSubjectPeriodViolation(occurrence, occurrence.dayKey,
        toMinutes(occurrence.start), toMinutes(occurrence.end));
      if (subjectViolation) {
        const oldViolation = previous && previous.item.code.trim().toLowerCase() === occurrence.item.code.trim().toLowerCase()
          ? getSubjectPeriodViolation(previous, previous.dayKey, toMinutes(previous.start), toMinutes(previous.end))
          : null;
        if (!oldViolation) return subjectViolation;
      }
    }

    if (scheduleChanged || teacherChanged || nameChanged) {
      if (!teacherRules || !teacherSchedules) return "Teacher scheduling rules are unavailable; class scheduling is unavailable.";
      const ruleViolation = getTeacherRuleViolation(occurrence, nextOccurrences, occurrence.dayKey,
        toMinutes(occurrence.start), toMinutes(occurrence.end));
      const sameTeacherAndTime = previous && previous.item.teacherId === occurrence.item.teacherId
        && previous.dayKey === occurrence.dayKey && previous.start === occurrence.start && previous.end === occurrence.end;
      const previousRuleViolation = sameTeacherAndTime
        ? getTeacherRuleViolation(previous, previousOccurrences, previous.dayKey, toMinutes(previous.start), toMinutes(previous.end))
        : null;
      if (ruleViolation && !previousRuleViolation) return ruleViolation;

      const hasProfileBreak = hasTeacherProfileBreakConflict(occurrence);
      const hadProfileBreak = sameTeacherAndTime && hasTeacherProfileBreakConflict(previous);
      if (hasProfileBreak && !hadProfileBreak) {
        return `Leave at least ${teacherRules.minimumClassBreakMinutes} minutes between ${occurrence.item.contact}'s classes.`;
      }

      const teacherConflict = teacherConflicts.find((conflict) => conflict.occurrenceIds.includes(occurrence.id));
      if (teacherConflict) {
        const alreadyExisted = previous && previousTeacherConflicts.some((conflict) => conflict.teacherId === teacherConflict.teacherId
          && conflict.dayKey === teacherConflict.dayKey && conflict.start === teacherConflict.start
          && conflict.end === teacherConflict.end
          && conflict.occurrenceIds.slice().sort().join(":") === teacherConflict.occurrenceIds.slice().sort().join(":"));
        if (!alreadyExisted) return teacherConflict.message;
      }
    }
  }
  return null;
}

function createGeneratedOccurrence(meeting, dayKey, start) {
  const duration = toMinutes(meeting.item.end) - toMinutes(meeting.item.start);
  return {
    id: `generated:${meeting.item.id}:${meeting.sourceDayKey}`,
    item: meeting.item,
    sourceDayKey: meeting.sourceDayKey,
    dayKey,
    start: formatClock(start),
    end: formatClock(start + duration),
    date: weekStart,
  };
}

function hasTeacherProfileBreakConflict(occurrence) {
  const teacherId = occurrence.item.teacherId;
  if (!teacherId) return false;
  const profile = teacherSchedules[teacherId];
  if (!profile) return true;
  const start = toMinutes(occurrence.start);
  const end = toMinutes(occurrence.end);
  return (profile[occurrence.dayKey] || []).some(([profileStart, profileEnd, type, title]) => {
    if (type !== "class") return false;
    const eventStart = toMinutes(profileStart);
    const eventEnd = toMinutes(profileEnd);
    if (title === occurrence.item.name && start === eventStart && end === eventEnd) return false;
    const gap = end <= eventStart ? eventStart - end : start >= eventEnd ? start - eventEnd : -1;
    return gap < teacherRules.minimumClassBreakMinutes;
  });
}

function findGeneratedTimetable() {
  if (!subjectPeriodRulesAvailable) {
    return { error: "Subject period rules could not be loaded. Fix the subject catalog data before generating a timetable." };
  }
  if (!teacherRules || !Array.isArray(teacherRules.allowedDays) || !teacherSchedules) {
    return { error: "Teacher scheduling rules are unavailable, so a safe timetable cannot be generated." };
  }

  const fixedOccurrences = scheduleItems.filter((item) => item.type === "study")
    .flatMap((item) => item.days.map((dayKey) => ({
      id: `fixed:${item.id}:${dayKey}`,
      item,
      sourceDayKey: dayKey,
      dayKey,
      start: item.start,
      end: item.end,
      date: weekStart,
    })));
  const classes = scheduleItems.filter((item) => item.type === "class");
  const meetings = classes.flatMap((item) => item.days.map((sourceDayKey) => {
    const current = getWeeklyPlacement(item.id, sourceDayKey);
    return {
      item,
      sourceDayKey,
      currentDay: current?.day || sourceDayKey,
      currentStart: current?.start || item.start,
    };
  }));
  if (meetings.length === 0) return { error: "There are no class meetings available to schedule." };

  const workStart = toMinutes(teacherRules.workStart);
  const workEnd = toMinutes(teacherRules.workEnd);
  meetings.forEach((meeting) => {
    const duration = toMinutes(meeting.item.end) - toMinutes(meeting.item.start);
    meeting.candidates = [];
    teacherRules.allowedDays.forEach((dayKey) => {
      if (!days.some((day) => day.key === dayKey)) return;
      for (let start = workStart; start + duration <= Math.min(workEnd, dayEnd); start += 15) {
        const occurrence = createGeneratedOccurrence(meeting, dayKey, start);
        const overlapsFixed = fixedOccurrences.some((entry) => entry.dayKey === dayKey
          && start < toMinutes(entry.end) && start + duration > toMinutes(entry.start));
        if (overlapsFixed || getSubjectPeriodViolation(occurrence, dayKey, start, start + duration)
          || hasTeacherProfileBreakConflict(occurrence)) continue;
        const initialOccurrences = [...fixedOccurrences, occurrence];
        if (getTeacherRuleViolation(occurrence, initialOccurrences, dayKey, start, start + duration)
          || findTeacherConflicts([occurrence]).length > 0) continue;
        const dayDistance = Math.abs(days.findIndex((day) => day.key === dayKey)
          - days.findIndex((day) => day.key === meeting.currentDay));
        const timeDistance = Math.abs(start - toMinutes(meeting.currentStart));
        const cost = (dayKey === meeting.currentDay ? 0 : 100000) + dayDistance * 1000 + timeDistance;
        meeting.candidates.push({ dayKey, start, occurrence, cost });
      }
    });
    meeting.candidates.sort((first, second) => first.cost - second.cost
      || days.findIndex((day) => day.key === first.dayKey) - days.findIndex((day) => day.key === second.dayKey)
      || first.start - second.start);
  });
  if (meetings.some((meeting) => meeting.candidates.length === 0)) {
    return { error: "At least one class has no available period under the current teacher and subject rules." };
  }
  meetings.sort((first, second) => first.candidates.length - second.candidates.length
    || first.item.id.localeCompare(second.item.id)
    || days.findIndex((day) => day.key === first.sourceDayKey) - days.findIndex((day) => day.key === second.sourceDayKey));

  const placed = [];
  let searchSteps = 0;
  const searchLimit = 50000;
  function placeNext(index) {
    if (index === meetings.length) return true;
    if (searchSteps >= searchLimit) return false;
    const meeting = meetings[index];
    for (const candidate of meeting.candidates) {
      searchSteps += 1;
      if (searchSteps > searchLimit) return false;
      if (placed.some((entry) => entry.item.id === meeting.item.id && entry.dayKey === candidate.dayKey)) continue;
      const duration = toMinutes(meeting.item.end) - toMinutes(meeting.item.start);
      const overlapsPlaced = [...fixedOccurrences, ...placed].some((entry) => entry.dayKey === candidate.dayKey
        && candidate.start < toMinutes(entry.end) && candidate.start + duration > toMinutes(entry.start));
      if (overlapsPlaced || getSubjectPeriodViolation(candidate.occurrence, candidate.dayKey, candidate.start, candidate.start + duration)
        || hasTeacherProfileBreakConflict(candidate.occurrence)) continue;
      const currentOccurrences = [...fixedOccurrences, ...placed, candidate.occurrence];
      if (getTeacherRuleViolation(candidate.occurrence, currentOccurrences, candidate.dayKey, candidate.start, candidate.start + duration)
        || findTeacherConflicts([...placed, candidate.occurrence]).some((conflict) => conflict.occurrenceIds.includes(candidate.occurrence.id))) continue;
      placed.push(candidate.occurrence);
      if (placeNext(index + 1)) return true;
      placed.pop();
    }
    return false;
  }

  if (!placeNext(0)) {
    const reason = searchSteps >= searchLimit
      ? "The search reached its limit before finding a safe timetable. Narrow the available subject periods and try again."
      : "No conflict-free timetable could be found. Review teacher availability, subject periods, and fixed study-group times.";
    return { error: reason };
  }
  const allOccurrences = [...fixedOccurrences, ...placed];
  if (findTeacherConflicts(allOccurrences).length || findClassroomConflicts(allOccurrences).length
    || findSubjectPeriodConflicts(allOccurrences).length) {
    return { error: "The generated timetable did not pass the final conflict check. No changes were applied." };
  }

  return {
    placements: placed.map((occurrence) => ({
      itemId: occurrence.item.id,
      sourceDayKey: occurrence.sourceDayKey,
      day: occurrence.dayKey,
      start: occurrence.start,
    })),
  };
}

function renderGenerationPreview(placements) {
  const sortedPlacements = [...placements].sort((first, second) => {
    const firstItemIndex = scheduleItems.findIndex((item) => item.id === first.itemId);
    const secondItemIndex = scheduleItems.findIndex((item) => item.id === second.itemId);
    return firstItemIndex - secondItemIndex
      || days.findIndex((day) => day.key === first.sourceDayKey) - days.findIndex((day) => day.key === second.sourceDayKey);
  });
  generationSummary.textContent = `A conflict-free recurring layout was found for ${placements.length} class meetings. Review the proposed times before applying.`;
  generationPreviewList.replaceChildren(...sortedPlacements.map((placement) => {
    const item = scheduleItems.find((entry) => entry.id === placement.itemId);
    const current = getWeeklyPlacement(placement.itemId, placement.sourceDayKey);
    const currentDay = current?.day || placement.sourceDayKey;
    const currentStart = current?.start || item.start;
    const duration = toMinutes(item.end) - toMinutes(item.start);
    const row = document.createElement("li");
    const subject = document.createElement("strong");
    subject.textContent = `${item.code} · ${item.name}`;
    const time = document.createElement("span");
    time.textContent = `Current: ${days.find((day) => day.key === currentDay).short} ${formatTime(currentStart)} → New: ${days.find((day) => day.key === placement.day).short} ${formatTime(placement.start)}–${formatTime(formatClock(toMinutes(placement.start) + duration))}`;
    row.append(subject, time);
    return row;
  }));
  generationError.hidden = true;
  generationError.textContent = "";
}

function openGenerationPreview() {
  const result = findGeneratedTimetable();
  if (result.error) {
    showScheduleFeedback(result.error, "error");
    return;
  }
  pendingWeeklyPlacements = result.placements;
  renderGenerationPreview(pendingWeeklyPlacements);
  generationDialog.showModal();
}

function applyGeneratedTimetable() {
  if (!pendingWeeklyPlacements) return;
  const placementCount = pendingWeeklyPlacements.length;
  if (!persistScheduleState(scheduleOverrides, pendingWeeklyPlacements, "The generated timetable could not be saved in your browser.")) {
    generationError.textContent = "The generated timetable could not be saved. Your current timetable is unchanged.";
    generationError.hidden = false;
    return;
  }
  pendingWeeklyPlacements = null;
  generationDialog.close();
  renderTimetable();
  showScheduleFeedback(`Generated timetable applied to ${placementCount} class meetings. One-off changes were preserved.`, "success");
}

function moveOccurrence(occurrenceId, targetDayKey, requestedStart) {
  const occurrences = getWeekOccurrences();
  const occurrence = occurrences.find((entry) => entry.id === occurrenceId);
  if (!occurrence || !days.some((day) => day.key === targetDayKey)) return false;
  const duration = toMinutes(occurrence.end) - toMinutes(occurrence.start);
  const start = Math.max(dayStart, Math.min(dayEnd - duration, Math.round(requestedStart / 15) * 15));
  const end = start + duration;
  if (targetDayKey === occurrence.dayKey && start === toMinutes(occurrence.start)) return true;
  const subjectPeriodViolation = getSubjectPeriodViolation(occurrence, targetDayKey, start, end);
  if (subjectPeriodViolation) {
    showScheduleFeedback(subjectPeriodViolation, "error");
    return false;
  }
  const roomConflict = getRoomConflict(occurrence, occurrences, targetDayKey, start, end);
  if (roomConflict) {
    showScheduleFeedback(`The room ${occurrence.item.location} is already booked for ${roomConflict.item.name} (${formatTime(roomConflict.start)}–${formatTime(roomConflict.end)}).`, "error");
    return false;
  }
  const conflict = occurrences.find((entry) => entry.id !== occurrenceId && entry.dayKey === targetDayKey
    && start < toMinutes(entry.end) && end > toMinutes(entry.start));
  if (conflict) {
    showScheduleFeedback(`That time overlaps with ${conflict.item.name} (${formatTime(conflict.start)}–${formatTime(conflict.end)}).`, "error");
    return false;
  }
  const ruleViolation = getTeacherRuleViolation(occurrence, occurrences, targetDayKey, start, end);
  if (ruleViolation) {
    showScheduleFeedback(ruleViolation, "error");
    return false;
  }

  const nextOverrides = scheduleOverrides.filter((entry) => entry.occurrenceId !== occurrenceId);
  const basePlacement = getWeeklyPlacement(occurrence.item.id, occurrence.sourceDayKey);
  const baseDay = basePlacement?.day || occurrence.sourceDayKey;
  const baseStart = basePlacement?.start || occurrence.item.start;
  if (targetDayKey !== baseDay || start !== toMinutes(baseStart)) {
    nextOverrides.push({ occurrenceId, day: targetDayKey, start: formatClock(start) });
  }
  if (!persistScheduleState(nextOverrides, weeklyPlacements, "This timetable change could not be saved in your browser.")) return false;
  selectedOccurrenceId = occurrenceId;
  renderTimetable();
  showScheduleFeedback(`${occurrence.item.name} moved to ${days.find((day) => day.key === targetDayKey).label} at ${formatTime(formatClock(start))}.`, "success");
  grid.querySelector(`[data-occurrence="${occurrenceId}"]`)?.focus();
  return true;
}

function getDayColumnAtPoint(x, y) {
  return [...grid.querySelectorAll(".timetable-day-column")].find((column) => {
    const bounds = column.getBoundingClientRect();
    return x >= bounds.left && x < bounds.right && y >= bounds.top && y <= bounds.bottom;
  });
}

function finishPointerDrag(event) {
  if (!pointerDrag || event.pointerId !== pointerDrag.pointerId) return;
  const drag = pointerDrag;
  pointerDrag = null;
  grid.querySelectorAll(".timetable-day-column").forEach((column) => column.classList.remove("drop-target"));
  grid.querySelectorAll(".timetable-event").forEach((button) => button.classList.remove("dragging"));
  if (!drag.moved) return;

  const column = getDayColumnAtPoint(event.clientX, event.clientY);
  if (!column) {
    showScheduleFeedback("Drop an event inside a day column to reschedule it.", "error");
    return;
  }
  const targetDayKey = column.dataset.day;
  if (!days.some((day) => day.key === targetDayKey)) return;
  const bounds = column.getBoundingClientRect();
  const requestedStart = dayStart + event.clientY - bounds.top - drag.offsetY;
  moveOccurrence(drag.occurrenceId, targetDayKey, requestedStart);
}

function formatWeekRange(start, end) {
  const startLabel = new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(start);
  const endLabel = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(end);
  return `${startLabel} – ${endLabel}`;
}

function updateTimetableViewControls() {
  const isDaily = timetableView === "day";
  const pageEyebrow = document.querySelector(".timetable-welcome .eyebrow");
  const pageTitle = document.querySelector(".timetable-welcome h1");
  const timetableTitle = document.querySelector("#timetable-title");
  const gridScroller = document.querySelector("#timetable-scroll");
  dailyViewButton.classList.toggle("active", isDaily);
  dailyViewButton.setAttribute("aria-pressed", String(isDaily));
  weeklyViewButton.classList.toggle("active", !isDaily);
  weeklyViewButton.setAttribute("aria-pressed", String(!isDaily));
  pageEyebrow.textContent = isDaily ? "YOUR DAY AT A GLANCE" : "YOUR WEEK, AT A GLANCE";
  pageTitle.textContent = `${isDaily ? "Daily" : "Weekly"} timetable`;
  timetableTitle.textContent = `Your ${isDaily ? "daily" : "weekly"} schedule`;
  previousPeriodButton.setAttribute("aria-label", `Previous ${isDaily ? "day" : "week"}`);
  nextPeriodButton.setAttribute("aria-label", `Next ${isDaily ? "day" : "week"}`);
  gridScroller.setAttribute("aria-label", isDaily
    ? "Daily timetable grid."
    : "Weekly timetable grid. Scroll horizontally to view all days.");
  document.querySelector("#timetable-stats").setAttribute("aria-label", `${isDaily ? "Daily" : "Weekly"} schedule overview`);
}

function setTimetableView(view) {
  if (view === timetableView) return;
  if (view === "week") weekStart = getMonday(selectedDate);
  timetableView = view;
  renderTimetable();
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

function createDayHeader(day, date, index, column = index + 2) {
  const heading = document.createElement("div");
  heading.className = "timetable-day-heading";
  heading.style.gridColumn = String(column);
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

function createEventButton(occurrence, conflicts = []) {
  const { item, id: occurrenceId, dayKey, start, end, date } = occurrence;
  const day = days.find((entry) => entry.key === dayKey);
  const button = document.createElement("button");
  button.type = "button";
  button.className = `timetable-event event-${item.type}`;
  button.setAttribute("aria-pressed", String(occurrenceId === selectedOccurrenceId));
  const conflictLabel = conflicts.map((conflict) => ` ${conflict.type === "classroom" ? "Classroom double-booking" : conflict.type === "subject" ? "Subject period restriction" : "Teacher scheduling"} conflict: ${conflict.message}`).join("");
  button.setAttribute("aria-label", `${item.name}, ${day.label} ${new Intl.DateTimeFormat("en", { month: "long", day: "numeric" }).format(date)}, ${formatTime(start)} to ${formatTime(end)}, ${item.location}. Use arrow keys to reschedule.${conflictLabel}`);
  button.setAttribute("aria-keyshortcuts", "ArrowUp ArrowDown ArrowLeft ArrowRight");
  button.dataset.occurrence = occurrenceId;
  if (conflicts.length) {
    if (conflicts.some((conflict) => conflict.type === "teacher")) button.classList.add("teacher-conflict");
    if (conflicts.some((conflict) => conflict.type === "classroom")) button.classList.add("classroom-conflict");
    if (conflicts.some((conflict) => conflict.type === "subject")) button.classList.add("subject-period-conflict");
    button.title = conflicts.map((conflict) => conflict.message).join("\n");
  }
  button.style.top = `${toMinutes(start) - dayStart}px`;
  button.style.height = `${toMinutes(end) - toMinutes(start)}px`;

  const code = document.createElement("span");
  code.className = "timetable-event-code";
  code.textContent = item.code;
  const name = document.createElement("span");
  name.className = "timetable-event-name";
  name.textContent = item.name;
  const time = document.createElement("span");
  time.className = "timetable-event-time";
  time.textContent = `${formatTime(start)} – ${formatTime(end)}`;
  button.append(code, name, time);
  button.addEventListener("click", () => {
    selectedOccurrenceId = occurrenceId;
    grid.querySelectorAll(".timetable-event").forEach((eventButton) => {
      eventButton.setAttribute("aria-pressed", String(eventButton.dataset.occurrence === selectedOccurrenceId));
    });
    renderEventDetails();
  });
  button.addEventListener("keydown", (event) => {
    if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    const dayIndex = days.findIndex((entry) => entry.key === dayKey);
    const targetDayIndex = dayIndex + (event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0);
    if (targetDayIndex < 0 || targetDayIndex >= days.length) {
      showScheduleFeedback("An event must stay within the displayed week.", "error");
      return;
    }
    const targetStart = toMinutes(start) + (event.key === "ArrowUp" ? -15 : event.key === "ArrowDown" ? 15 : 0);
    const moved = moveOccurrence(occurrenceId, days[targetDayIndex].key, targetStart);
    if (moved && timetableView === "day" && targetDayIndex !== dayIndex) {
      selectedDate = addDays(weekStart, targetDayIndex);
      renderTimetable();
      grid.querySelector(`[data-occurrence="${occurrenceId}"]`)?.focus();
    }
  });
  return button;
}

function renderEventDetails() {
  details.replaceChildren();
  const occurrence = getVisibleOccurrences().find((entry) => entry.id === selectedOccurrenceId);
  if (!occurrence) {
    const empty = document.createElement("p");
    empty.className = "timetable-detail-empty";
    empty.textContent = "Select a class or study group to see its details.";
    details.append(empty);
    return;
  }

  const { item, date, start, end } = occurrence;
  const day = days.find((entry) => entry.key === occurrence.dayKey);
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
  dateValue.textContent = `${day.label}, ${new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(date)} · ${formatTime(start)} – ${formatTime(end)}`;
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
  const actions = document.createElement("div");
  actions.className = "event-detail-actions";
  const editButton = document.createElement("button");
  editButton.type = "button";
  editButton.textContent = "Edit recurring series";
  editButton.addEventListener("click", () => openMeetingEditor(item));
  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "event-delete-button";
  deleteButton.textContent = "Delete recurring series";
  deleteButton.addEventListener("click", () => openMeetingDeleteConfirmation(item));
  actions.append(editButton, deleteButton);
  details.append(heading, dateItem, locationItem, contactItem, actions);
}

function updateMeetingTypeFields() {
  const isClass = document.querySelector("#meeting-type").value === "class";
  document.querySelector("#class-meeting-fields").hidden = !isClass;
  document.querySelector("#study-meeting-fields").hidden = isClass;
  document.querySelector("#meeting-code").required = isClass;
  document.querySelector("#meeting-teacher").required = isClass;
  document.querySelector("#meeting-contact").required = !isClass;
}

function showMeetingFormError(message) {
  meetingFormError.textContent = message;
  meetingFormError.hidden = false;
}

function clearMeetingFormError() {
  meetingFormError.textContent = "";
  meetingFormError.hidden = true;
  meetingForm.querySelectorAll("input, select").forEach((field) => field.setCustomValidity(""));
}

function validateMeetingFormFields() {
  const type = document.querySelector("#meeting-type").value;
  const nameInput = document.querySelector("#meeting-name");
  const codeInput = document.querySelector("#meeting-code");
  const teacherInput = document.querySelector("#meeting-teacher");
  const contactInput = document.querySelector("#meeting-contact");
  const locationInput = document.querySelector("#meeting-location");
  const startInput = document.querySelector("#meeting-start");
  const endInput = document.querySelector("#meeting-end");
  const fields = [nameInput, codeInput, teacherInput, contactInput, locationInput, startInput, endInput];
  fields.forEach((field) => field.setCustomValidity(""));

  const requiredTextFields = type === "class"
    ? [[nameInput, "Enter a meeting name."], [codeInput, "Enter a course code."], [locationInput, "Enter a location."]]
    : [[nameInput, "Enter a meeting name."], [contactInput, "Enter who is hosting the study group."], [locationInput, "Enter a location."]];
  for (const [field, message] of requiredTextFields) {
    if (!field.value.trim()) {
      field.setCustomValidity(message);
      return field;
    }
  }
  if (type === "class" && !teacherOptions.some((teacher) => teacher.id === teacherInput.value)) {
    teacherInput.setCustomValidity("Choose a teacher from the list.");
    return teacherInput;
  }

  for (const field of [startInput, endInput]) {
    if (!field.value) {
      field.setCustomValidity("Choose a time between 8:00 AM and 6:00 PM in 15-minute increments.");
      return field;
    }
    if (!field.checkValidity()) {
      field.setCustomValidity("Choose a time between 8:00 AM and 6:00 PM in 15-minute increments.");
      return field;
    }
  }
  if (toMinutes(endInput.value) <= toMinutes(startInput.value)) {
    endInput.setCustomValidity("The end time must be later than the start time.");
    return endInput;
  }
  return null;
}

function openMeetingEditor(item = null) {
  editingMeetingId = item?.id || null;
  meetingForm.reset();
  meetingForm.querySelectorAll("input, select").forEach((field) => field.setCustomValidity(""));
  meetingFormError.hidden = true;
  meetingFormError.textContent = "";
  document.querySelector("#meeting-dialog-title").textContent = item ? "Edit recurring series" : "Add weekly meeting";
  document.querySelector("#meeting-type").value = item?.type || "class";
  document.querySelector("#meeting-code").value = item?.type === "class" ? item.code : "";
  document.querySelector("#meeting-name").value = item?.name || "";
  document.querySelector("#meeting-teacher").value = item?.teacherId || teacherOptions[0].id;
  document.querySelector("#meeting-contact").value = item?.type === "study" ? item.contact : "Student-led";
  document.querySelector("#meeting-location").value = item?.location || "";
  document.querySelector("#meeting-start").value = item?.start || "08:00";
  document.querySelector("#meeting-end").value = item?.end || "09:00";
  meetingForm.querySelectorAll('input[name="days"]').forEach((input) => {
    input.checked = Boolean(item?.days.includes(input.value));
  });
  updateMeetingTypeFields();
  if (item && weeklyPlacements.some((placement) => placement.itemId === item.id)) {
    document.querySelector("#meeting-dialog-note").textContent = "These fields show the saved weekly pattern; generated placements may differ by day. Changing days or times replaces those placements. Details-only edits preserve them, and dated one-off moves are kept where they still match the series.";
  } else {
    document.querySelector("#meeting-dialog-note").textContent = "All selected days share this time window. Dated one-off moves remain where they still match the series.";
  }
  meetingDialog.showModal();
  document.querySelector("#meeting-name").focus();
}

function createMeetingId() {
  let id;
  do {
    meetingIdSequence += 1;
    id = `manual-${Date.now()}-${meetingIdSequence}`;
  } while (scheduleItems.some((item) => item.id === id));
  return id;
}

function saveMeeting(event) {
  event.preventDefault();
  meetingFormError.hidden = true;
  meetingFormError.textContent = "";
  const invalidField = validateMeetingFormFields();
  if (invalidField) {
    showMeetingFormError(invalidField.validationMessage);
    invalidField.reportValidity();
    return;
  }
  if (!meetingForm.reportValidity()) return;
  const formData = new FormData(meetingForm);
  const type = String(formData.get("type"));
  const selectedDays = formData.getAll("days").map(String);
  if (selectedDays.length === 0) {
    showMeetingFormError("Choose at least one weekday for this recurring series.");
    meetingForm.querySelector('input[name="days"]').focus();
    return;
  }

  const teacherId = String(formData.get("teacherId") || "");
  const selectedTeacher = teacherOptions.find((teacher) => teacher.id === teacherId);
  const item = {
    id: editingMeetingId || createMeetingId(),
    code: type === "class" ? String(formData.get("code")).trim() : "STUDY GROUP",
    name: String(formData.get("name")).trim(),
    days: selectedDays,
    start: String(formData.get("start")),
    end: String(formData.get("end")),
    location: String(formData.get("location")).trim(),
    contact: type === "class" ? selectedTeacher?.name || "" : String(formData.get("contact")).trim(),
    type,
  };
  if (type === "class") item.teacherId = teacherId;
  if (!isValidScheduleItem(item)) {
    showMeetingFormError("The meeting details are invalid. Check the selected teacher and time window.");
    return;
  }

  const previousItem = scheduleItems.find((entry) => entry.id === editingMeetingId);
  const scheduleDefinitionChanged = !previousItem || previousItem.type !== item.type
    || previousItem.start !== item.start || previousItem.end !== item.end
    || previousItem.days.length !== item.days.length
    || previousItem.days.some((day) => !item.days.includes(day));
  const nextItems = previousItem
    ? scheduleItems.map((entry) => entry.id === item.id ? item : entry)
    : [...scheduleItems, item];
  const nextPlacements = weeklyPlacements.filter((placement) => placement.itemId !== item.id || !scheduleDefinitionChanged);
  if (!isValidScheduleItems(nextItems)) {
    showMeetingFormError("The weekly schedule could not be validated. Check for duplicate or incomplete entries.");
    return;
  }
  const violation = getManualScheduleViolation(item.id, nextItems, nextPlacements);
  if (violation) {
    showMeetingFormError(violation);
    return;
  }
  const nextOverrides = scheduleOverrides.filter((override) => isValidOverrideForItems(override, nextItems));
  if (!persistScheduleState(nextOverrides, nextPlacements, "This weekly schedule could not be saved in your browser.", nextItems)) {
    showMeetingFormError("The weekly schedule could not be saved. Your current timetable is unchanged.");
    return;
  }
  meetingDialog.close();
  renderTimetable();
  showScheduleFeedback(`${item.name} ${previousItem ? "updated" : "added"} to the recurring weekly schedule.`, "success");
}

function openMeetingDeleteConfirmation(item) {
  deletingMeetingId = item.id;
  meetingDeleteName.textContent = item.name;
  meetingDeleteDialog.showModal();
}

function deleteMeeting() {
  const item = scheduleItems.find((entry) => entry.id === deletingMeetingId);
  if (!item) {
    meetingDeleteDialog.close();
    return;
  }
  const nextItems = scheduleItems.filter((entry) => entry.id !== item.id);
  const nextOverrides = scheduleOverrides.filter((override) => {
    const separator = override.occurrenceId.lastIndexOf("@");
    return override.occurrenceId.slice(0, separator) !== item.id;
  });
  const nextPlacements = weeklyPlacements.filter((placement) => placement.itemId !== item.id);
  if (!persistScheduleState(nextOverrides, nextPlacements, "This weekly series could not be deleted from your browser.", nextItems)) return;
  deletingMeetingId = null;
  selectedOccurrenceId = null;
  meetingDeleteDialog.close();
  renderTimetable();
  showScheduleFeedback(`${item.name} and its weekly meetings were deleted.`, "success");
}

function renderTimetable() {
  grid.replaceChildren();
  updateTimetableViewControls();
  const occurrences = getWeekOccurrences();
  const teacherConflicts = findTeacherConflicts(occurrences);
  const classroomConflicts = findClassroomConflicts(occurrences);
  const subjectPeriodConflicts = findSubjectPeriodConflicts(occurrences);
  const visibleOccurrences = getVisibleOccurrences(occurrences);
  const selectedDayKey = days[(selectedDate.getDay() + 6) % 7].key;
  const visibleTeacherConflicts = timetableView === "day"
    ? teacherConflicts.filter((conflict) => conflict.dayKey === selectedDayKey)
    : teacherConflicts;
  const visibleClassroomConflicts = timetableView === "day"
    ? classroomConflicts.filter((conflict) => conflict.dayKey === selectedDayKey)
    : classroomConflicts;
  const visibleSubjectPeriodConflicts = timetableView === "day"
    ? subjectPeriodConflicts.filter((conflict) => conflict.dayKey === selectedDayKey)
    : subjectPeriodConflicts;
  renderTeacherConflicts(visibleTeacherConflicts);
  renderClassroomConflicts(visibleClassroomConflicts);
  renderSubjectPeriodConflicts(visibleSubjectPeriodConflicts);
  if (!visibleOccurrences.some((occurrence) => occurrence.id === selectedOccurrenceId)) {
    selectedOccurrenceId = visibleOccurrences[0]?.id || null;
  }
  const isDaily = timetableView === "day";
  const selectedDay = days.find((day) => day.key === selectedDayKey);
  weekRange.textContent = isDaily
    ? new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric", year: "numeric" }).format(selectedDate)
    : formatWeekRange(weekStart, addDays(weekStart, 6));
  grid.classList.toggle("daily-view", isDaily);
  grid.setAttribute("aria-label", isDaily
    ? `Daily timetable for ${weekRange.textContent}`
    : `Weekly timetable, ${weekRange.textContent}`);

  const corner = document.createElement("div");
  corner.className = "timetable-corner";
  corner.textContent = "Time";
  const visibleDays = isDaily ? [selectedDay] : days;
  grid.append(corner);
  visibleDays.forEach((day) => {
    const dayIndex = days.findIndex((entry) => entry.key === day.key);
    const date = isDaily ? selectedDate : addDays(weekStart, dayIndex);
    grid.append(createDayHeader(day, date, dayIndex, isDaily ? 2 : dayIndex + 2));
  });
  grid.append(createTimeAxis());
  visibleDays.forEach((day) => {
    const dayIndex = days.findIndex((entry) => entry.key === day.key);
    const date = isDaily ? selectedDate : addDays(weekStart, dayIndex);
    const column = document.createElement("div");
    column.className = `timetable-day-column${dayIndex > 4 ? " weekend" : ""}`;
    column.style.gridColumn = String(isDaily ? 2 : dayIndex + 2);
    column.dataset.day = day.key;
    column.setAttribute("role", "group");
    column.setAttribute("aria-label", `${day.label}, ${new Intl.DateTimeFormat("en", { month: "long", day: "numeric" }).format(date)}`);
    const dateKey = formatDateKey(date);
    const dayOccurrences = visibleOccurrences.filter((occurrence) => occurrence.dayKey === day.key
      && formatDateKey(occurrence.date) === dateKey);
    if (dayOccurrences.length === 0) {
      const emptyLabel = document.createElement("span");
      emptyLabel.className = "empty-day-label";
      emptyLabel.textContent = "No events";
      column.append(emptyLabel);
    }
    dayOccurrences.forEach((occurrence) => {
      const occurrenceConflicts = teacherConflicts.filter((conflict) => conflict.occurrenceIds.includes(occurrence.id));
      occurrenceConflicts.push(...classroomConflicts.filter((conflict) => conflict.occurrenceIds.includes(occurrence.id)));
      occurrenceConflicts.push(...subjectPeriodConflicts.filter((conflict) => conflict.occurrenceIds.includes(occurrence.id)));
      column.append(createEventButton(occurrence, occurrenceConflicts));
    });
    grid.append(column);
  });
  renderEventDetails();
  renderSummary();
}

grid.addEventListener("pointerdown", (event) => {
  const button = event.target.closest(".timetable-event");
  if (!button || event.button !== 0 || pointerDrag) return;
  const bounds = button.getBoundingClientRect();
  pointerDrag = {
    occurrenceId: button.dataset.occurrence,
    pointerId: event.pointerId,
    startX: event.clientX,
    startY: event.clientY,
    offsetY: Math.min(bounds.height, Math.max(0, event.clientY - bounds.top)),
    button,
    moved: false,
  };
});

document.addEventListener("pointermove", (event) => {
  if (!pointerDrag || event.pointerId !== pointerDrag.pointerId) return;
  if (!pointerDrag.moved && Math.hypot(event.clientX - pointerDrag.startX, event.clientY - pointerDrag.startY) < 6) return;
  pointerDrag.moved = true;
  pointerDrag.button.classList.add("dragging");
  const targetColumn = getDayColumnAtPoint(event.clientX, event.clientY);
  grid.querySelectorAll(".timetable-day-column").forEach((column) => {
    column.classList.toggle("drop-target", column === targetColumn);
  });
});

document.addEventListener("pointerup", finishPointerDrag);
document.addEventListener("pointercancel", () => {
  if (!pointerDrag) return;
  pointerDrag = null;
  grid.querySelectorAll(".timetable-day-column").forEach((column) => column.classList.remove("drop-target"));
  grid.querySelectorAll(".timetable-event").forEach((button) => button.classList.remove("dragging"));
});

function renderSummary() {
  const occurrences = getVisibleOccurrences();
  const classes = occurrences.filter((occurrence) => occurrence.item.type === "class");
  const studyGroups = occurrences.filter((occurrence) => occurrence.item.type === "study");
  const courseCount = new Set(classes.map((occurrence) => occurrence.item.code)).size;
  const classMinutes = classes.reduce((total, occurrence) => total + toMinutes(occurrence.end) - toMinutes(occurrence.start), 0);
  const isDaily = timetableView === "day";
  const isToday = formatDateKey(selectedDate) === formatDateKey(todayStart);
  const isCurrentWeek = formatDateKey(weekStart) === formatDateKey(currentMonday);
  const periodScope = isDaily
    ? (isToday ? "TODAY" : "SELECTED DAY")
    : (isCurrentWeek ? "THIS WEEK" : "SELECTED WEEK");
  document.querySelector("#course-count").textContent = String(courseCount);
  document.querySelector("#course-scope").textContent = periodScope;
  document.querySelector("#class-hours").textContent = String(Math.round(classMinutes / 6) / 10);
  document.querySelector("#class-hours-label").textContent = isDaily
    ? `In class ${isToday ? "today" : "this day"}`
    : `In class ${isCurrentWeek ? "this week" : "during selected week"}`;
  document.querySelector("#study-meeting-count").textContent = String(studyGroups.length);
  document.querySelector("#meeting-scope").textContent = isDaily ? (isToday ? "TODAY" : "THIS DAY") : periodScope;
  document.querySelector("#meeting-count").textContent = String(occurrences.length);
  document.querySelector("#meeting-label").textContent = isDaily
    ? `Scheduled meetings ${isToday ? "today" : "this day"}`
    : `Scheduled meetings ${isCurrentWeek ? "this week" : "during selected week"}`;
}

previousPeriodButton.addEventListener("click", () => {
  if (timetableView === "day") {
    selectedDate = addDays(selectedDate, -1);
    weekStart = getMonday(selectedDate);
  } else {
    weekStart = addDays(weekStart, -7);
    selectedDate = new Date(weekStart);
  }
  renderTimetable();
});

nextPeriodButton.addEventListener("click", () => {
  if (timetableView === "day") {
    selectedDate = addDays(selectedDate, 1);
    weekStart = getMonday(selectedDate);
  } else {
    weekStart = addDays(weekStart, 7);
    selectedDate = new Date(weekStart);
  }
  renderTimetable();
});

document.querySelector("#current-week").addEventListener("click", () => {
  weekStart = new Date(currentMonday);
  selectedDate = new Date(todayStart);
  renderTimetable();
});

dailyViewButton.addEventListener("click", () => setTimetableView("day"));
weeklyViewButton.addEventListener("click", () => setTimetableView("week"));
document.querySelector("#generate-timetable").addEventListener("click", openGenerationPreview);
document.querySelector("#apply-generated-timetable").addEventListener("click", applyGeneratedTimetable);
document.querySelector("#add-weekly-meeting").addEventListener("click", () => openMeetingEditor());
document.querySelector("#meeting-type").addEventListener("change", updateMeetingTypeFields);
meetingForm.addEventListener("submit", saveMeeting);
meetingForm.addEventListener("input", clearMeetingFormError);
meetingForm.addEventListener("change", clearMeetingFormError);
document.querySelector("#cancel-meeting-edit").addEventListener("click", () => meetingDialog.close());
document.querySelector("#cancel-meeting-delete").addEventListener("click", () => meetingDeleteDialog.close());
document.querySelector("#confirm-meeting-delete").addEventListener("click", deleteMeeting);
meetingDialog.addEventListener("close", () => {
  editingMeetingId = null;
});
meetingDeleteDialog.addEventListener("close", () => {
  deletingMeetingId = null;
});
generationDialog.addEventListener("close", () => {
  pendingWeeklyPlacements = null;
  generationError.hidden = true;
});

const teacherSelect = document.querySelector("#meeting-teacher");
teacherSelect.replaceChildren(...teacherOptions.map((teacher) => {
  const option = document.createElement("option");
  option.value = teacher.id;
  option.textContent = teacher.name;
  return option;
}));
loadScheduleOverrides();
loadSubjectPeriodRestrictions();
renderTimetable();
