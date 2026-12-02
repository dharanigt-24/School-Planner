(() => {
  const performanceStorageKey = "campus-student-performance-v1";
  const timetableStorageKey = "campus-weekly-timetable-v1";
  const resourceStorageKey = "campus-resources-v1";
  const subjectStorageKey = "campus-subjects-v1";
  const dayKeys = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
  const weekdayKeys = dayKeys.slice(0, 5);
  const initialScheduleItems = window.CAMPUS_INITIAL_SCHEDULE_ITEMS;
  const initialResources = window.CAMPUS_INITIAL_RESOURCES;
  const campusBuildings = window.CAMPUS_BUILDINGS;
  const teacherSchedules = window.CAMPUS_TEACHER_SCHEDULES;
  const teacherRules = window.CAMPUS_TEACHER_RULES;
  const performanceDialog = document.querySelector("#performance-dialog");
  const performanceForm = document.querySelector("#performance-form");
  const performanceFeedback = document.querySelector("#performance-feedback");
  const efficiencyFeedback = document.querySelector("#efficiency-feedback");
  const performanceData = { value: null };
  const metricFields = [
    { key: "gradeAverage", valueId: "grade-average-value", label: "Grade average" },
    { key: "attendanceRate", valueId: "performance-attendance-value", label: "Attendance" },
    { key: "assignmentCompletion", valueId: "assignment-completion-value", label: "Assignment completion" },
  ];

  function showFeedback(element, message, type = "error") {
    element.textContent = message;
    element.className = `metrics-feedback feedback-${type}`;
    element.hidden = false;
  }

  function readStoredValue(key, label) {
    try {
      return { ok: true, value: window.localStorage.getItem(key) };
    } catch (error) {
      console.error(`Could not read ${label}.`, error);
      return { ok: false, value: null };
    }
  }

  function isPercentage(value) {
    return typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 100;
  }

  function formatNumber(value) {
    return Number(value.toFixed(1)).toString();
  }

  function formatPercent(value) {
    return `${formatNumber(value)}%`;
  }

  function calculatePerformanceScore(metrics) {
    return Number(((metrics.gradeAverage + metrics.attendanceRate + metrics.assignmentCompletion) / 3).toFixed(1));
  }

  function isValidPerformanceState(state) {
    return state && state.version === 1 && state.metrics
      && metricFields.every((field) => isPercentage(state.metrics[field.key]))
      && typeof state.updatedAt === "string" && !Number.isNaN(Date.parse(state.updatedAt))
      && Array.isArray(state.history) && state.history.length <= 12
      && state.history.every((entry) => entry && /^\d{4}-\d{2}-\d{2}$/.test(entry.date)
        && isPercentage(entry.score));
  }

  function loadPerformanceData() {
    performanceData.value = null;
    const stored = readStoredValue(performanceStorageKey, "academic performance metrics");
    if (!stored.ok) {
      renderPerformance();
      showFeedback(performanceFeedback, "Your browser blocked access to performance data. Scores cannot be loaded or saved.");
      return;
    }
    if (!stored.value) {
      performanceFeedback.hidden = true;
      renderPerformance();
      return;
    }

    let saved;
    try {
      saved = JSON.parse(stored.value);
    } catch (error) {
      console.error("Saved academic performance data is not valid JSON.", error);
      renderPerformance();
      showFeedback(performanceFeedback, "Saved performance data is invalid. Enter and save new metrics to replace it.");
      return;
    }
    if (!isValidPerformanceState(saved)) {
      console.error("Saved academic performance data did not match the expected format.");
      renderPerformance();
      showFeedback(performanceFeedback, "Saved performance data has an unsupported format. Enter and save new metrics to replace it.");
      return;
    }
    performanceData.value = saved;
    performanceFeedback.hidden = true;
    renderPerformance();
  }

  function renderPerformance() {
    const score = document.querySelector("#performance-score");
    const updated = document.querySelector("#performance-updated");
    const history = document.querySelector("#performance-history");
    const attendanceValue = document.querySelector("#dashboard-attendance-value");
    const attendanceUnit = document.querySelector("#dashboard-attendance-unit");
    const attendanceBar = document.querySelector("#dashboard-attendance-bar");
    const attendanceCaption = document.querySelector("#dashboard-attendance-caption");
    const data = performanceData.value;

    if (!data) {
      score.textContent = "Not set";
      updated.textContent = "No score saved yet";
      history.replaceChildren();
      const empty = document.createElement("span");
      empty.className = "score-history-empty";
      empty.textContent = "Saved scores will be tracked here.";
      history.append(empty);
      history.removeAttribute("role");
      history.removeAttribute("aria-label");
      metricFields.forEach((field) => {
        document.querySelector(`#${field.valueId}`).textContent = "Not entered";
        const track = document.querySelector(`[data-metric="${field.key}"] .metric-track`);
        track.hidden = true;
      });
      attendanceValue.textContent = "—";
      attendanceUnit.hidden = true;
      attendanceBar.style.width = "0%";
      attendanceCaption.textContent = "Enter your metrics to track attendance.";
      return;
    }

    score.textContent = formatNumber(calculatePerformanceScore(data.metrics));
    updated.textContent = `Updated ${new Date(data.updatedAt).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}`;
    metricFields.forEach((field) => {
      const value = data.metrics[field.key];
      document.querySelector(`#${field.valueId}`).textContent = formatPercent(value);
      const track = document.querySelector(`[data-metric="${field.key}"] .metric-track`);
      track.hidden = false;
      track.querySelector("span").style.width = `${value}%`;
    });
    attendanceValue.textContent = formatNumber(data.metrics.attendanceRate);
    attendanceUnit.hidden = false;
    attendanceBar.style.width = `${data.metrics.attendanceRate}%`;
    attendanceCaption.textContent = "From your saved academic metrics.";

    history.replaceChildren();
    const recentEntries = data.history.slice(-8);
    history.setAttribute("role", "img");
    history.setAttribute("aria-label", `Recent equal-weight performance scores: ${recentEntries
      .map((entry) => `${entry.date}, ${formatNumber(entry.score)} out of 100`).join("; ")}`);
    recentEntries.forEach((entry) => {
      const bar = document.createElement("span");
      bar.className = "score-history-bar";
      bar.style.setProperty("--score-height", `${Math.max(4, entry.score * 0.44)}px`);
      bar.title = `${entry.date}: ${formatNumber(entry.score)} out of 100`;
      history.append(bar);
    });
  }

  function localDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function savePerformance(event) {
    event.preventDefault();
    if (!performanceForm.reportValidity()) return;

    const formData = new FormData(performanceForm);
    const metrics = {};
    for (const field of metricFields) {
      const value = Number(formData.get(field.key));
      if (!isPercentage(value)) {
        showFeedback(performanceFeedback, `${field.label} must be a number from 0 to 100.`);
        return;
      }
      metrics[field.key] = value;
    }

    const now = new Date();
    const score = calculatePerformanceScore(metrics);
    const history = performanceData.value ? performanceData.value.history.slice() : [];
    const snapshot = { date: localDateKey(now), score };
    const sameDayIndex = history.findIndex((entry) => entry.date === snapshot.date);
    if (sameDayIndex >= 0) history[sameDayIndex] = snapshot;
    else history.push(snapshot);
    const nextState = { version: 1, metrics, updatedAt: now.toISOString(), history: history.slice(-12) };

    try {
      window.localStorage.setItem(performanceStorageKey, JSON.stringify(nextState));
    } catch (error) {
      console.error("Could not save academic performance metrics.", error);
      showFeedback(performanceFeedback, "Performance data could not be saved. Check your browser storage settings and try again.");
      return;
    }

    performanceData.value = nextState;
    renderPerformance();
    performanceFeedback.hidden = true;
    performanceDialog.close();
  }

  function openPerformanceEditor() {
    const metrics = performanceData.value ? performanceData.value.metrics : null;
    metricFields.forEach((field) => {
      const input = performanceForm.elements.namedItem(field.key);
      input.value = metrics ? formatNumber(metrics[field.key]) : "";
    });
    performanceDialog.showModal();
  }

  function isValidTime(value) {
    return typeof value === "string" && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);
  }

  function toMinutes(value) {
    const [hours, minutes] = value.split(":").map(Number);
    return hours * 60 + minutes;
  }

  function isValidScheduleItem(item) {
    return item && typeof item.id === "string" && item.id.trim()
      && typeof item.code === "string" && item.code.trim()
      && typeof item.name === "string" && item.name.trim()
      && ["class", "study"].includes(item.type)
      && Array.isArray(item.days) && item.days.length > 0
      && item.days.every((key) => dayKeys.includes(key))
      && new Set(item.days).size === item.days.length
      && isValidTime(item.start) && isValidTime(item.end)
      && toMinutes(item.start) < toMinutes(item.end)
      && typeof item.location === "string"
      && (item.type !== "class" || (typeof item.teacherId === "string" && item.teacherId.trim()));
  }

  function isValidOverride(override) {
    return override && typeof override.occurrenceId === "string"
      && /^[a-z0-9-]+@\d{4}-\d{2}-\d{2}$/i.test(override.occurrenceId)
      && dayKeys.includes(override.day) && isValidTime(override.start);
  }

  function isValidWeeklyPlacement(placement) {
    return placement && typeof placement.itemId === "string" && placement.itemId.trim()
      && dayKeys.includes(placement.sourceDayKey) && dayKeys.includes(placement.day)
      && isValidTime(placement.start);
  }

  function copyScheduleItems(items) {
    return items.map((item) => ({ ...item, days: item.days.slice() }));
  }

  function loadScheduleState(warnings) {
    const stored = readStoredValue(timetableStorageKey, "saved timetable data");
    if (!stored.ok) {
      warnings.push("The browser blocked timetable access; sample schedule indicators are shown.");
      return { items: copyScheduleItems(initialScheduleItems), overrides: [], placements: [] };
    }
    if (!stored.value) return { items: copyScheduleItems(initialScheduleItems), overrides: [], placements: [] };

    let saved;
    try {
      saved = JSON.parse(stored.value);
    } catch (error) {
      console.error("Saved timetable data is not valid JSON.", error);
      warnings.push("Saved timetable data is invalid; sample schedule indicators are shown.");
      return { items: copyScheduleItems(initialScheduleItems), overrides: [], placements: [] };
    }

    const supportedVersion = saved && [1, 2, 3].includes(saved.version);
    const items = saved && saved.version === 3 ? saved.scheduleItems : initialScheduleItems;
    const overrides = saved && Array.isArray(saved.overrides) ? saved.overrides : null;
    const placements = saved && saved.version >= 2 && Array.isArray(saved.weeklyPlacements)
      ? saved.weeklyPlacements
      : saved && saved.version === 1 ? [] : null;
    const validItems = Array.isArray(items) && items.every(isValidScheduleItem)
      && new Set(items.map((item) => item.id)).size === items.length;
    const validOverrides = overrides && overrides.every(isValidOverride)
      && new Set(overrides.map((override) => override.occurrenceId)).size === overrides.length;
    const validPlacements = placements && placements.every(isValidWeeklyPlacement)
      && new Set(placements.map((placement) => `${placement.itemId}:${placement.sourceDayKey}`)).size === placements.length
      && placements.every((placement) => items.some((item) => item.id === placement.itemId && item.days.includes(placement.sourceDayKey)));
    if (!supportedVersion || !validItems || !validOverrides || !validPlacements) {
      console.error("Saved timetable data did not match the expected format.");
      warnings.push("Saved timetable data has an unsupported format; sample schedule indicators are shown.");
      return { items: copyScheduleItems(initialScheduleItems), overrides: [], placements: [] };
    }
    return { items: copyScheduleItems(items), overrides, placements };
  }

  function getMonday(date) {
    const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
    return monday;
  }

  function addDays(date, count) {
    const result = new Date(date);
    result.setDate(result.getDate() + count);
    return result;
  }

  function getWeekOccurrences(state) {
    const weekStart = getMonday(new Date());
    const placementBySource = new Map(state.placements.map((placement) => [
      `${placement.itemId}:${placement.sourceDayKey}`,
      placement,
    ]));
    const overrideByOccurrence = new Map(state.overrides.map((override) => [override.occurrenceId, override]));
    const occurrences = [];

    state.items.forEach((item) => {
      item.days.forEach((sourceDayKey) => {
        const sourceDate = addDays(weekStart, dayKeys.indexOf(sourceDayKey));
        const id = `${item.id}@${localDateKey(sourceDate)}`;
        const placement = placementBySource.get(`${item.id}:${sourceDayKey}`);
        const override = overrideByOccurrence.get(id);
        const duration = toMinutes(item.end) - toMinutes(item.start);
        const dayKey = override ? override.day : placement ? placement.day : sourceDayKey;
        const start = override ? override.start : placement ? placement.start : item.start;
        const endMinutes = toMinutes(start) + duration;
        occurrences.push({
          id,
          item,
          dayKey,
          start,
          end: `${String(Math.floor(endMinutes / 60)).padStart(2, "0")}:${String(endMinutes % 60).padStart(2, "0")}`,
        });
      });
    });
    return occurrences;
  }

  function isValidRestriction(restriction) {
    return restriction && Array.isArray(restriction.days) && restriction.days.length > 0
      && restriction.days.every((key) => dayKeys.includes(key))
      && new Set(restriction.days).size === restriction.days.length
      && isValidTime(restriction.start) && isValidTime(restriction.end)
      && toMinutes(restriction.start) < toMinutes(restriction.end);
  }

  function loadSubjectRestrictions(warnings) {
    const stored = readStoredValue(subjectStorageKey, "subject period restrictions");
    if (!stored.ok) {
      warnings.push("Subject period rules could not be read; conflict indicators exclude those checks.");
      return new Map();
    }
    if (!stored.value) return new Map();

    let saved;
    try {
      saved = JSON.parse(stored.value);
    } catch (error) {
      console.error("Saved subject data is not valid JSON.", error);
      warnings.push("Saved subject period rules are invalid; conflict indicators exclude those checks.");
      return new Map();
    }
    const valid = saved && saved.version === 1 && Array.isArray(saved.subjects)
      && saved.subjects.every((subject) => subject && typeof subject.code === "string" && subject.code.trim()
        && (subject.periodRestriction == null || isValidRestriction(subject.periodRestriction)))
      && new Set(saved.subjects.map((subject) => subject.code.trim().toLowerCase())).size === saved.subjects.length;
    if (!valid) {
      console.error("Saved subject period rules did not match the expected format.");
      warnings.push("Saved subject period rules have an unsupported format; conflict indicators exclude those checks.");
      return new Map();
    }
    return new Map(saved.subjects.filter((subject) => subject.periodRestriction)
      .map((subject) => [subject.code.trim().toLowerCase(), subject.periodRestriction]));
  }

  function loadResourceRecords(warnings) {
    const stored = readStoredValue(resourceStorageKey, "saved resource inventory");
    if (!stored.ok) {
      warnings.push("The browser blocked resource access; sample inventory indicators are shown.");
      return initialResources;
    }
    if (!stored.value) return initialResources;

    let saved;
    try {
      saved = JSON.parse(stored.value);
    } catch (error) {
      console.error("Saved resource inventory is not valid JSON.", error);
      warnings.push("Saved resource data is invalid; sample inventory indicators are shown.");
      return initialResources;
    }
    const valid = saved && saved.version === 1 && Array.isArray(saved.resources)
      && saved.resources.every(isValidResource)
      && new Set(saved.resources.map((resource) => resource.id)).size === saved.resources.length;
    if (!valid) {
      console.error("Saved resource inventory did not match the expected format.");
      warnings.push("Saved resource data has an unsupported format; sample inventory indicators are shown.");
      return initialResources;
    }
    return saved.resources;
  }

  function isValidResource(resource) {
    return resource && typeof resource.id === "string" && /^[a-z0-9-]+$/i.test(resource.id)
      && ["equipment", "supply"].includes(resource.type)
      && typeof resource.name === "string" && resource.name.trim().length > 0 && resource.name.length <= 80
      && typeof resource.category === "string" && resource.category.trim().length > 0 && resource.category.length <= 50
      && Number.isInteger(resource.quantity) && resource.quantity >= 0 && resource.quantity <= 100000
      && typeof resource.unit === "string" && resource.unit.trim().length > 0 && resource.unit.length <= 24
      && (resource.buildingId == null || campusBuildings.some((building) => building.id === resource.buildingId))
      && (resource.roomId == null || (typeof resource.roomId === "string" && resource.buildingId != null))
      && typeof resource.notes === "string" && resource.notes.length <= 250;
  }

  function hasOverlap(first, second) {
    return toMinutes(first.start) < toMinutes(second.end) && toMinutes(first.end) > toMinutes(second.start);
  }

  function normalizeRoomLabel(value) {
    return value.trim().replace(/\s+/g, " ").toLowerCase();
  }

  function getConflictMeetings(occurrences, restrictions) {
    const affected = new Set();
    for (let firstIndex = 0; firstIndex < occurrences.length; firstIndex += 1) {
      const first = occurrences[firstIndex];
      for (let secondIndex = firstIndex + 1; secondIndex < occurrences.length; secondIndex += 1) {
        const second = occurrences[secondIndex];
        if (first.dayKey !== second.dayKey || !hasOverlap(first, second)) continue;
        affected.add(first.id);
        affected.add(second.id);
      }
    }

    occurrences.forEach((occurrence) => {
      const item = occurrence.item;
      if (item.type === "class" && teacherSchedules && teacherSchedules[item.teacherId]) {
        const profileEvents = teacherSchedules[item.teacherId][occurrence.dayKey] || [];
        profileEvents.forEach((profileEvent) => {
          if (!Array.isArray(profileEvent) || profileEvent.length < 4
            || !isValidTime(profileEvent[0]) || !isValidTime(profileEvent[1])) return;
          const sameScheduledEvent = profileEvent[3].trim().toLowerCase() === item.name.trim().toLowerCase()
            && profileEvent[0] === occurrence.start && profileEvent[1] === occurrence.end;
          if (sameScheduledEvent || !hasOverlap(occurrence, { start: profileEvent[0], end: profileEvent[1] })) return;
          affected.add(occurrence.id);
        });
      }

      if (item.type !== "class") return;
      const restriction = restrictions.get(item.code.trim().toLowerCase());
      if (restriction && (!restriction.days.includes(occurrence.dayKey)
        || toMinutes(occurrence.start) < toMinutes(restriction.start)
        || toMinutes(occurrence.end) > toMinutes(restriction.end))) {
        affected.add(occurrence.id);
      }
    });
    return affected;
  }

  function percentage(part, total) {
    return total > 0 ? Number((part / total * 100).toFixed(1)) : 0;
  }

  function formatHours(minutes) {
    return `${formatNumber(minutes / 60)} h`;
  }

  function appendEfficiencyMetric(container, label, value, detail, percent) {
    const metric = document.createElement("div");
    metric.className = "efficiency-metric";
    const heading = document.createElement("div");
    heading.className = "efficiency-metric-heading";
    const name = document.createElement("span");
    name.textContent = label;
    const metricValue = document.createElement("strong");
    metricValue.textContent = value;
    heading.append(name, metricValue);

    const track = document.createElement("div");
    track.className = "metric-track";
    track.setAttribute("role", "progressbar");
    track.setAttribute("aria-label", label);
    track.setAttribute("aria-valuemin", "0");
    track.setAttribute("aria-valuemax", "100");
    track.setAttribute("aria-valuenow", String(Math.max(0, Math.min(100, percent))));
    track.setAttribute("aria-valuetext", value);
    const fill = document.createElement("span");
    fill.style.width = `${Math.max(0, Math.min(100, percent))}%`;
    track.append(fill);

    const explanation = document.createElement("p");
    explanation.className = "efficiency-metric-detail";
    explanation.textContent = detail;
    metric.append(heading, track, explanation);
    container.append(metric);
  }

  function renderEfficiency() {
    const warnings = [];
    const scheduleState = loadScheduleState(warnings);
    const occurrences = getWeekOccurrences(scheduleState);
    const subjectRestrictions = loadSubjectRestrictions(warnings);
    const resources = loadResourceRecords(warnings);
    const conflictMeetings = getConflictMeetings(occurrences, subjectRestrictions);
    const clearMeetings = Math.max(0, occurrences.length - conflictMeetings.size);
    const conflictFreeRate = percentage(clearMeetings, occurrences.length);
    const classOccurrences = occurrences.filter((occurrence) => occurrence.item.type === "class" && occurrence.item.teacherId);
    const assignedTeachers = new Set(classOccurrences.map((occurrence) => occurrence.item.teacherId));
    const classMinutes = classOccurrences.reduce((total, occurrence) => total + toMinutes(occurrence.end) - toMinutes(occurrence.start), 0);
    const weeklyTeachingLimit = teacherRules && Number.isFinite(teacherRules.maxWeeklyTeachingMinutes)
      ? teacherRules.maxWeeklyTeachingMinutes
      : 16 * 60;
    if (!teacherRules || !Number.isFinite(teacherRules.maxWeeklyTeachingMinutes)) {
      warnings.push("Teacher-capacity indicators use the documented 16-hour fallback because teacher rules are unavailable.");
    }
    const teacherCapacity = assignedTeachers.size * weeklyTeachingLimit;
    const teacherRate = percentage(classMinutes, teacherCapacity);
    const weekdayRoomOccurrences = occurrences.filter((occurrence) => weekdayKeys.includes(occurrence.dayKey)
      && occurrence.item.location.trim());
    const roomLabels = new Set(weekdayRoomOccurrences.map((occurrence) => normalizeRoomLabel(occurrence.item.location)));
    const bookedRoomMinutes = weekdayRoomOccurrences.reduce((total, occurrence) => total
      + toMinutes(occurrence.end) - toMinutes(occurrence.start), 0);
    const openRoomMinutes = roomLabels.size * weekdayKeys.length * 10 * 60;
    const roomRate = percentage(bookedRoomMinutes, openRoomMinutes);
    const assignedResources = resources.filter((resource) => typeof resource.buildingId === "string" && resource.buildingId.trim()).length;
    const resourceRate = percentage(assignedResources, resources.length);

    const metrics = document.querySelector("#efficiency-metrics");
    metrics.replaceChildren();
    appendEfficiencyMetric(metrics, "Conflict-free meetings", `${formatNumber(conflictFreeRate)}%`,
      `${clearMeetings} of ${occurrences.length} scheduled meetings clear · ${conflictMeetings.size} meeting${conflictMeetings.size === 1 ? "" : "s"} flagged`,
      conflictFreeRate);
    appendEfficiencyMetric(metrics, "Timetabled teacher capacity", `${formatNumber(teacherRate)}%`,
      `${formatHours(classMinutes)} of ${formatHours(teacherCapacity)} · ${assignedTeachers.size} assigned teacher${assignedTeachers.size === 1 ? "" : "s"} × ${formatHours(weeklyTeachingLimit)} cap`,
      teacherRate);
    appendEfficiencyMetric(metrics, "Timetabled room utilization", `${formatNumber(roomRate)}%`,
      `${formatHours(bookedRoomMinutes)} of ${formatHours(openRoomMinutes)} · ${roomLabels.size} weekday location${roomLabels.size === 1 ? "" : "s"}`,
      roomRate);
    appendEfficiencyMetric(metrics, "Resources with a building assignment", `${formatNumber(resourceRate)}%`,
      `${assignedResources} of ${resources.length} inventory record${resources.length === 1 ? "" : "s"} assigned`,
      resourceRate);

    if (warnings.length) showFeedback(efficiencyFeedback, warnings.join(" "));
    else efficiencyFeedback.hidden = true;
  }

  document.querySelector("#edit-performance").addEventListener("click", openPerformanceEditor);
  performanceForm.addEventListener("submit", savePerformance);
  loadPerformanceData();
  renderEfficiency();

  window.addEventListener("storage", (event) => {
    if (event.key === performanceStorageKey || event.key === timetableStorageKey
      || event.key === resourceStorageKey || event.key === subjectStorageKey) {
      if (event.key === performanceStorageKey) {
        performanceData.value = null;
        loadPerformanceData();
      }
      renderEfficiency();
    }
  });
})();
