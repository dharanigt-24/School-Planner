(() => {
  const performanceStorageKey = "campus-student-performance-v1";
  const timetableStorageKey = "campus-weekly-timetable-v1";
  const resourceStorageKey = "campus-resources-v1";
  const subjectStorageKey = "campus-subjects-v1";
  const challengeStorageKey = "campus-school-management-challenges-v1";
  const challengeIds = ["academic-baseline", "room-ready", "teacher-balance", "academic-excellence"];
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
  const challengeFeedback = document.querySelector("#challenge-feedback");
  const performanceData = { value: null };
  const challengeState = { completedLevels: [], manualCompletion: false, canPersist: true };
  let challengeView = "active";
  let challengeViewBeforeRestart = "active";
  let restartingCompletedRun = false;
  let latestChallengeMetrics = null;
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

  function isValidChallengeState(state) {
    return state && [1, 2].includes(state.version) && Array.isArray(state.completedLevels)
      && state.completedLevels.length <= challengeIds.length
      && state.completedLevels.every((id, index) => id === challengeIds[index])
      && (state.version === 1 || typeof state.manualCompletion === "boolean");
  }

  function loadChallengeState() {
    challengeState.completedLevels = [];
    challengeState.manualCompletion = false;
    challengeState.canPersist = true;
    const stored = readStoredValue(challengeStorageKey, "school management challenge progress");
    if (!stored.ok) {
      challengeState.canPersist = false;
      showFeedback(challengeFeedback, "Challenge progress could not be read or saved because browser storage is unavailable.");
      return;
    }
    if (!stored.value) {
      challengeFeedback.hidden = true;
      return;
    }

    let saved;
    try {
      saved = JSON.parse(stored.value);
    } catch (error) {
      console.error("Saved challenge progress is not valid JSON.", error);
      challengeState.canPersist = false;
      showFeedback(challengeFeedback, "Saved challenge progress is invalid and was not changed.");
      return;
    }
    if (!isValidChallengeState(saved)) {
      console.error("Saved challenge progress did not match the expected format.");
      challengeState.canPersist = false;
      showFeedback(challengeFeedback, "Saved challenge progress has an unsupported format and was not changed.");
      return;
    }
    challengeState.completedLevels = saved.completedLevels.slice();
    challengeState.manualCompletion = saved.version === 2 && saved.manualCompletion;
    challengeFeedback.hidden = true;
  }

  function persistChallengeState(completedLevels, manualCompletion) {
    if (!challengeState.canPersist) {
      showFeedback(challengeFeedback, "Challenge progress cannot be saved because browser storage is unavailable or invalid.");
      return false;
    }

    try {
      window.localStorage.setItem(challengeStorageKey, JSON.stringify({
        version: 2,
        completedLevels,
        manualCompletion,
      }));
    } catch (error) {
      console.error("Could not save school management challenge progress.", error);
      challengeState.canPersist = false;
      showFeedback(challengeFeedback, "Challenge progress could not be saved. Check your browser storage settings.");
      return false;
    }
    challengeFeedback.hidden = true;
    return true;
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
    renderEfficiency();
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

  function getTeacherProfileConflicts(occurrences) {
    const affected = new Set();
    occurrences.forEach((occurrence) => {
      const item = occurrence.item;
      if (item.type !== "class" || !teacherSchedules || !teacherSchedules[item.teacherId]) return;
      const profileEvents = teacherSchedules[item.teacherId][occurrence.dayKey] || [];
      profileEvents.forEach((profileEvent) => {
        if (!Array.isArray(profileEvent) || profileEvent.length < 4
          || !isValidTime(profileEvent[0]) || !isValidTime(profileEvent[1])) return;
        const sameScheduledEvent = profileEvent[3].trim().toLowerCase() === item.name.trim().toLowerCase()
          && profileEvent[0] === occurrence.start && profileEvent[1] === occurrence.end;
        if (!sameScheduledEvent && hasOverlap(occurrence, { start: profileEvent[0], end: profileEvent[1] })) {
          affected.add(occurrence.id);
        }
      });
    });
    return affected;
  }

  function getRoomConflicts(occurrences) {
    const affected = new Set();
    for (let firstIndex = 0; firstIndex < occurrences.length; firstIndex += 1) {
      const first = occurrences[firstIndex];
      const firstLocation = normalizeRoomLabel(first.item.location);
      if (!firstLocation) continue;
      for (let secondIndex = firstIndex + 1; secondIndex < occurrences.length; secondIndex += 1) {
        const second = occurrences[secondIndex];
        if (first.dayKey !== second.dayKey || firstLocation !== normalizeRoomLabel(second.item.location)
          || !hasOverlap(first, second)) continue;
        affected.add(first.id);
        affected.add(second.id);
      }
    }
    return affected;
  }

  function getTeacherRuleStatus(occurrences, weeklyTeachingLimit) {
    const classOccurrences = occurrences.filter((occurrence) => occurrence.item.type === "class"
      && occurrence.item.teacherId);
    const affected = getTeacherProfileConflicts(occurrences);
    const weeklyLoads = new Map();
    const dailyClasses = new Map();
    const allowedDays = teacherRules && Array.isArray(teacherRules.allowedDays) ? teacherRules.allowedDays : weekdayKeys;
    const workStart = teacherRules && isValidTime(teacherRules.workStart) ? toMinutes(teacherRules.workStart) : 8 * 60;
    const workEnd = teacherRules && isValidTime(teacherRules.workEnd) ? toMinutes(teacherRules.workEnd) : 17 * 60;
    const dailyTeachingLimit = teacherRules && Number.isFinite(teacherRules.maxDailyTeachingMinutes)
      ? teacherRules.maxDailyTeachingMinutes
      : 4 * 60;
    const minimumBreak = teacherRules && Number.isFinite(teacherRules.minimumClassBreakMinutes)
      ? teacherRules.minimumClassBreakMinutes
      : 15;

    classOccurrences.forEach((occurrence) => {
      const teacherId = occurrence.item.teacherId;
      const duration = toMinutes(occurrence.end) - toMinutes(occurrence.start);
      weeklyLoads.set(teacherId, (weeklyLoads.get(teacherId) || 0) + duration);
      const dayKey = `${teacherId}:${occurrence.dayKey}`;
      const classes = dailyClasses.get(dayKey) || [];
      classes.push(occurrence);
      dailyClasses.set(dayKey, classes);

      if (!allowedDays.includes(occurrence.dayKey) || toMinutes(occurrence.start) < workStart
        || toMinutes(occurrence.end) > workEnd) affected.add(occurrence.id);
    });

    weeklyLoads.forEach((minutes, teacherId) => {
      if (minutes > weeklyTeachingLimit) {
        classOccurrences.filter((occurrence) => occurrence.item.teacherId === teacherId)
          .forEach((occurrence) => affected.add(occurrence.id));
      }
    });
    dailyClasses.forEach((classes) => {
      const minutes = classes.reduce((total, occurrence) => total
        + toMinutes(occurrence.end) - toMinutes(occurrence.start), 0);
      if (minutes > dailyTeachingLimit) classes.forEach((occurrence) => affected.add(occurrence.id));
      classes.sort((first, second) => toMinutes(first.start) - toMinutes(second.start));
      for (let index = 1; index < classes.length; index += 1) {
        const gap = toMinutes(classes[index].start) - toMinutes(classes[index - 1].end);
        if (gap < minimumBreak) {
          affected.add(classes[index - 1].id);
          affected.add(classes[index].id);
        }
      }
    });

    const maximumWeeklyLoad = Math.max(0, ...weeklyLoads.values());
    return { affected, maximumWeeklyLoad, classCount: classOccurrences.length };
  }

  function getConflictMeetings(occurrences, restrictions) {
    const affected = new Set();
    getTeacherProfileConflicts(occurrences).forEach((id) => affected.add(id));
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

  function getChallengeDefinitions(metrics) {
    const academicScore = performanceData.value ? calculatePerformanceScore(performanceData.value.metrics) : null;
    const academicInputCount = performanceData.value ? metricFields.length : 0;
    const roomCount = metrics.roomLabels.size;
    const roomConflicts = metrics.roomConflicts.size;
    const teacherIssueCount = metrics.teacherStatus.affected.size;
    const teacherLoadWithinLimit = metrics.teacherStatus.maximumWeeklyLoad <= metrics.weeklyTeachingLimit;
    const classCount = metrics.teacherStatus.classCount;
    const teacherLoadProgress = metrics.teacherStatus.maximumWeeklyLoad > 0
      ? Math.min(1, metrics.weeklyTeachingLimit / metrics.teacherStatus.maximumWeeklyLoad)
      : 0;
    const teacherRuleProgress = classCount > 0
      ? (classCount - Math.min(classCount, teacherIssueCount)) / classCount
      : 0;

    return [
      {
        id: challengeIds[0],
        title: "Set your academic baseline",
        goal: "Save grade average, attendance, and assignment completion.",
        detail: `${academicInputCount} of ${metricFields.length} academic metrics saved.`,
        progress: academicInputCount / metricFields.length * 100,
        complete: academicInputCount === metricFields.length,
        action: "metrics",
      },
      {
        id: challengeIds[1],
        title: "Prepare the rooms",
        goal: "Use at least 3 weekday locations and clear all same-location double bookings.",
        detail: `${roomCount} weekday location${roomCount === 1 ? "" : "s"} · target 3 · ${roomConflicts} meeting${roomConflicts === 1 ? "" : "s"} in room conflicts.`,
        progress: Math.min(1, roomCount / 3) * 75 + (roomConflicts === 0 ? 25 : 0),
        complete: roomCount >= 3 && roomConflicts === 0,
        action: "timetable",
      },
      {
        id: challengeIds[2],
        title: "Balance the teacher schedule",
        goal: "Resolve teacher-rule conflicts and keep each assigned teacher within the 16-hour weekly limit.",
        detail: `${teacherIssueCount} of ${classCount} class meetings flagged · highest load ${formatHours(metrics.teacherStatus.maximumWeeklyLoad)} of ${formatHours(metrics.weeklyTeachingLimit)}.`,
        progress: teacherRuleProgress * 50 + teacherLoadProgress * 50,
        complete: classCount > 0 && teacherIssueCount === 0 && teacherLoadWithinLimit,
        action: "timetable",
      },
      {
        id: challengeIds[3],
        title: "Reach academic excellence",
        goal: "Raise your equally weighted academic score to at least 80.",
        detail: academicScore === null ? "Enter your metrics to calculate a score · target 80."
          : `Current score ${formatNumber(academicScore)} · target 80.`,
        progress: academicScore === null ? 0 : Math.min(100, academicScore / 80 * 100),
        complete: academicScore !== null && academicScore >= 80,
        action: "metrics",
      },
    ];
  }

  function createChallengeCard(level, index, status) {
    const needsManualConfirmation = status === "active" && challengeState.manualCompletion && level.complete;
    const card = document.createElement("li");
    card.className = "challenge-level";
    card.dataset.status = status;
    if (needsManualConfirmation) card.dataset.ready = "true";

    const header = document.createElement("div");
    header.className = "challenge-level-heading";
    const number = document.createElement("span");
    number.className = "challenge-level-number";
    number.textContent = `LEVEL ${index + 1}`;
    const badge = document.createElement("span");
    badge.className = "challenge-level-status";
    badge.textContent = needsManualConfirmation ? "READY"
      : status === "complete" ? "COMPLETE" : status === "active" ? "ACTIVE" : "LOCKED";
    header.append(number, badge);

    const title = document.createElement("h3");
    title.textContent = level.title;
    const goal = document.createElement("p");
    goal.className = "challenge-level-goal";
    goal.textContent = level.goal;
    const detail = document.createElement("p");
    detail.className = "challenge-level-detail";
    detail.textContent = level.detail;

    const progressTrack = document.createElement("div");
    progressTrack.className = "challenge-progress-track";
    progressTrack.setAttribute("role", "progressbar");
    progressTrack.setAttribute("aria-label", `${level.title} progress`);
    progressTrack.setAttribute("aria-valuemin", "0");
    progressTrack.setAttribute("aria-valuemax", "100");
    const progress = Math.max(0, Math.min(100, level.progress));
    progressTrack.setAttribute("aria-valuenow", String(Math.round(progress)));
    const progressFill = document.createElement("span");
    progressFill.style.width = `${progress}%`;
    progressTrack.append(progressFill);

    card.append(header, title, goal, detail, progressTrack);
    if (status === "active") {
      if (needsManualConfirmation) {
        const action = document.createElement("button");
        action.className = "challenge-action";
        action.type = "button";
        action.textContent = "Confirm level complete";
        action.addEventListener("click", () => completeChallengeLevel(level.id));
        card.append(action);
      } else if (level.action === "metrics") {
        const action = document.createElement("button");
        action.className = "challenge-action";
        action.type = "button";
        action.textContent = "Update academic metrics";
        action.addEventListener("click", () => document.querySelector("#edit-performance").click());
        card.append(action);
      } else {
        const action = document.createElement("a");
        action.className = "challenge-action";
        action.href = "timetable.html";
        action.textContent = level.id === "room-ready" ? "Review room schedule" : "Review teacher schedule";
        card.append(action);
      }
    }
    return card;
  }

  function updateChallengeScreens() {
    document.querySelector("#challenge-active-screen").hidden = challengeView !== "active";
    document.querySelector("#challenge-paused-screen").hidden = challengeView !== "paused";
    document.querySelector("#challenge-restart-screen").hidden = challengeView !== "restart";
    document.querySelector("#challenge-complete-screen").hidden = challengeView !== "complete";
  }

  function beginChallengeRestart() {
    challengeViewBeforeRestart = challengeView;
    restartingCompletedRun = challengeState.completedLevels.length === challengeIds.length;
    document.querySelector("#challenge-restart-title").textContent = restartingCompletedRun
      ? "Play all four levels again?"
      : "Restart this level?";
    document.querySelector("#challenge-restart-copy").textContent = restartingCompletedRun
      ? "Your saved school data will stay. Goals already met will be ready for you to confirm as you replay."
      : "Previously completed levels and your saved school data will stay. Progress will use your current planner data; confirm the goal again when you're ready.";
    document.querySelector("#confirm-challenge-restart").textContent = restartingCompletedRun
      ? "Play again"
      : "Restart level";
    challengeView = "restart";
    updateChallengeScreens();
    document.querySelector("#cancel-challenge-restart").focus();
  }

  function cancelChallengeRestart() {
    challengeView = challengeViewBeforeRestart;
    updateChallengeScreens();
    renderEfficiency();
    const control = challengeView === "paused" ? "#paused-restart-challenge"
      : challengeView === "complete" ? "#replay-challenges" : "#pause-challenge";
    document.querySelector(control).focus();
  }

  function confirmChallengeRestart() {
    const completedLevels = restartingCompletedRun ? [] : challengeState.completedLevels.slice();
    if (!persistChallengeState(completedLevels, true)) return;
    challengeState.completedLevels = completedLevels;
    challengeState.manualCompletion = true;
    challengeView = "active";
    restartingCompletedRun = false;
    renderEfficiency();
    document.querySelector("#pause-challenge").focus();
  }

  function completeChallengeLevel(levelId) {
    if (!challengeState.manualCompletion || challengeView !== "active" || !latestChallengeMetrics) return;
    const currentLevelId = challengeIds[challengeState.completedLevels.length];
    const level = getChallengeDefinitions(latestChallengeMetrics).find((entry) => entry.id === levelId);
    if (levelId !== currentLevelId || !level || !level.complete) {
      showFeedback(challengeFeedback, "This level's goal is not currently met. Review the latest planner data and try again.");
      renderEfficiency();
      return;
    }

    const completedLevels = [...challengeState.completedLevels, levelId];
    if (!persistChallengeState(completedLevels, true)) return;
    challengeState.completedLevels = completedLevels;
    challengeState.manualCompletion = true;
    renderEfficiency();
    const nextAction = document.querySelector("#challenge-active-screen:not([hidden]) .challenge-level[data-status=\"active\"] .challenge-action");
    (nextAction || document.querySelector("#replay-challenges")).focus();
  }

  function renderChallenges(metrics) {
    if (challengeView === "paused" || challengeView === "restart") {
      updateChallengeScreens();
      return;
    }
    latestChallengeMetrics = metrics;
    if (challengeState.completedLevels.length === challengeIds.length) challengeView = "complete";
    else if (challengeView === "complete") challengeView = "active";

    const levels = getChallengeDefinitions(metrics);
    const completed = new Set(challengeState.completedLevels);
    const list = document.querySelector("#challenge-levels");
    let canUnlock = true;
    let firstActiveLevel = null;
    let changed = false;
    list.replaceChildren();

    levels.forEach((level, index) => {
      const unlocked = canUnlock;
      if (unlocked && level.complete && !completed.has(level.id) && !challengeState.manualCompletion) {
        completed.add(level.id);
        changed = true;
      }
      const isComplete = completed.has(level.id);
      const status = isComplete ? "complete" : unlocked ? "active" : "locked";
      if (status === "active" && firstActiveLevel === null) firstActiveLevel = index + 1;
      list.append(createChallengeCard(level, index, status));
      canUnlock = isComplete;
    });

    if (changed) {
      challengeState.completedLevels = challengeIds.filter((id) => completed.has(id));
      if (challengeState.canPersist) persistChallengeState(challengeState.completedLevels, challengeState.manualCompletion);
    }

    if (challengeState.completedLevels.length === challengeIds.length) challengeView = "complete";
    document.querySelector("#challenge-current-level").textContent = firstActiveLevel
      ? `LEVEL ${firstActiveLevel} OF ${levels.length}`
      : "ALL LEVELS CLEAR";
    updateChallengeScreens();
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
    const roomConflicts = getRoomConflicts(occurrences);
    const teacherStatus = getTeacherRuleStatus(occurrences, weeklyTeachingLimit);
    const challengeMetrics = { roomLabels, roomConflicts, teacherStatus, weeklyTeachingLimit };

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
    renderChallenges(challengeMetrics);

    if (warnings.length) showFeedback(efficiencyFeedback, warnings.join(" "));
    else efficiencyFeedback.hidden = true;
  }

  document.querySelector("#edit-performance").addEventListener("click", openPerformanceEditor);
  performanceForm.addEventListener("submit", savePerformance);
  document.querySelector("#pause-challenge").addEventListener("click", () => {
    challengeView = "paused";
    updateChallengeScreens();
    document.querySelector("#resume-challenge").focus();
  });
  document.querySelector("#resume-challenge").addEventListener("click", () => {
    challengeView = "active";
    renderEfficiency();
    const control = document.querySelector("#challenge-active-screen").hidden
      ? "#replay-challenges" : "#pause-challenge";
    document.querySelector(control).focus();
  });
  document.querySelector("#restart-challenge").addEventListener("click", beginChallengeRestart);
  document.querySelector("#paused-restart-challenge").addEventListener("click", beginChallengeRestart);
  document.querySelector("#cancel-challenge-restart").addEventListener("click", cancelChallengeRestart);
  document.querySelector("#confirm-challenge-restart").addEventListener("click", confirmChallengeRestart);
  document.querySelector("#replay-challenges").addEventListener("click", beginChallengeRestart);
  loadPerformanceData();
  loadChallengeState();
  renderEfficiency();

  window.addEventListener("storage", (event) => {
    if (event.key === performanceStorageKey || event.key === timetableStorageKey
      || event.key === resourceStorageKey || event.key === subjectStorageKey || event.key === challengeStorageKey) {
      if (event.key === performanceStorageKey) {
        performanceData.value = null;
        loadPerformanceData();
      }
      if (event.key === challengeStorageKey) loadChallengeState();
      renderEfficiency();
    }
  });

  window.addEventListener("campus-data-restored", () => {
    if (challengeView === "restart") {
      challengeView = "active";
      restartingCompletedRun = false;
    }
    performanceData.value = null;
    loadPerformanceData();
    loadChallengeState();
    renderEfficiency();
  });
})();
