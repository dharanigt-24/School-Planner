(() => {
  const storageKeys = [
    "campus-classrooms-v1",
    "campus-groups-sections-v1",
    "campus-subjects-v1",
    "campus-weekly-timetable-v1",
    "campus-resources-v1",
    "campus-student-performance-v1",
    "campus-school-management-challenges-v1",
    "campus-dashboard-assignments-v1",
  ];
  const dayKeys = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
  const colors = ["lilac", "mint", "peach", "blue", "gold", "rose"];
  const performanceFields = ["gradeAverage", "attendanceRate", "assignmentCompletion"];
  const challengeIds = ["academic-baseline", "room-ready", "teacher-balance", "academic-excellence"];
  const campusBuildings = window.CAMPUS_BUILDINGS;
  const scheduleDefaults = window.CAMPUS_INITIAL_SCHEDULE_ITEMS;
  const teacherSchedules = window.CAMPUS_TEACHER_SCHEDULES;
  const backupFeedback = document.querySelector("#backup-feedback");
  const backupFileInput = document.querySelector("#backup-file");
  const maxBackupBytes = 5 * 1024 * 1024;

  function showFeedback(message, state) {
    backupFeedback.textContent = message;
    backupFeedback.dataset.state = state;
    backupFeedback.hidden = false;
  }

  function isValidClassroom(room) {
    return room && typeof room.id === "string" && room.id.length > 0
      && typeof room.name === "string" && room.name.trim().length > 0 && room.name.length <= 70
      && typeof room.roomNumber === "string" && room.roomNumber.trim().length > 0 && room.roomNumber.length <= 16
      && ["Classroom", "Science lab", "Lecture hall", "Study room", "Computer lab"].includes(room.type)
      && Number.isInteger(room.floor) && room.floor >= 1 && room.floor <= 20
      && Number.isInteger(room.capacity) && room.capacity >= 1 && room.capacity <= 500
      && ["available", "in-use", "reserved", "maintenance"].includes(room.status)
      && Array.isArray(room.equipment) && room.equipment.length <= 10
      && room.equipment.every((item) => typeof item === "string" && item.length <= 60);
  }

  function isValidClassroomState(state) {
    if (!state || state.version !== 1 || !Array.isArray(state.buildings)
      || state.buildings.length !== campusBuildings.length) return false;
    const seenBuildings = new Set();
    return state.buildings.every((savedBuilding) => {
      if (!savedBuilding || typeof savedBuilding.id !== "string" || seenBuildings.has(savedBuilding.id)
        || !campusBuildings.some((building) => building.id === savedBuilding.id)
        || !Number.isInteger(savedBuilding.floors) || savedBuilding.floors < 1 || savedBuilding.floors > 20
        || !Array.isArray(savedBuilding.rooms) || !savedBuilding.rooms.every(isValidClassroom)) return false;
      seenBuildings.add(savedBuilding.id);
      const roomIds = new Set(savedBuilding.rooms.map((room) => room.id));
      const roomNumbers = new Set(savedBuilding.rooms.map((room) => room.roomNumber.trim().toLowerCase()));
      const roomNames = new Set(savedBuilding.rooms.map((room) => room.name.trim().toLowerCase()));
      return roomIds.size === savedBuilding.rooms.length
        && roomNumbers.size === savedBuilding.rooms.length
        && roomNames.size === savedBuilding.rooms.length;
    }) && seenBuildings.size === campusBuildings.length;
  }

  function isValidGroup(group) {
    return group && typeof group.id === "string" && typeof group.name === "string"
      && group.name.trim().length > 0 && group.name.length <= 60
      && typeof group.course === "string" && group.course.length <= 50
      && typeof group.description === "string" && group.description.length <= 240
      && typeof group.day === "string" && typeof group.time === "string"
      && typeof group.location === "string" && group.location.length <= 70
      && Number.isInteger(group.memberCount) && Number.isInteger(group.capacity)
      && group.memberCount >= 0 && group.capacity >= 2 && group.capacity <= 40
      && group.memberCount <= group.capacity && colors.includes(group.color);
  }

  function isValidSection(section) {
    return section && typeof section.id === "string" && typeof section.code === "string"
      && section.code.trim().length > 0 && section.code.length <= 20
      && typeof section.course === "string" && section.course.trim().length > 0 && section.course.length <= 60
      && typeof section.instructor === "string" && section.instructor.length <= 50
      && typeof section.day === "string" && typeof section.time === "string"
      && typeof section.location === "string" && section.location.length <= 70
      && Number.isInteger(section.enrolled) && Number.isInteger(section.capacity)
      && section.enrolled >= 0 && section.capacity >= 1 && section.capacity <= 500
      && section.enrolled <= section.capacity && colors.includes(section.color);
  }

  function isValidGroupsState(state) {
    return state && state.version === 1 && Array.isArray(state.groups) && state.groups.every(isValidGroup)
      && Array.isArray(state.sections) && state.sections.every(isValidSection)
      && Array.isArray(state.groupMemberships)
      && state.groupMemberships.every((id) => typeof id === "string" && state.groups.some((group) => group.id === id))
      && Array.isArray(state.sectionEnrollments)
      && state.sectionEnrollments.every((id) => typeof id === "string" && state.sections.some((section) => section.id === id))
      && new Set(state.groups.map((group) => group.id)).size === state.groups.length
      && new Set(state.sections.map((section) => section.id)).size === state.sections.length
      && new Set(state.groupMemberships).size === state.groupMemberships.length
      && new Set(state.sectionEnrollments).size === state.sectionEnrollments.length;
  }

  function timeToMinutes(value) {
    const [hours, minutes] = value.split(":").map(Number);
    return hours * 60 + minutes;
  }

  function isValidPeriodRestriction(restriction) {
    return restriction && Array.isArray(restriction.days) && restriction.days.length > 0
      && restriction.days.every((day) => dayKeys.includes(day))
      && new Set(restriction.days).size === restriction.days.length
      && typeof restriction.start === "string" && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(restriction.start)
      && typeof restriction.end === "string" && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(restriction.end)
      && timeToMinutes(restriction.start) >= 8 * 60 && timeToMinutes(restriction.end) <= 18 * 60
      && timeToMinutes(restriction.start) % 15 === 0 && timeToMinutes(restriction.end) % 15 === 0
      && timeToMinutes(restriction.start) < timeToMinutes(restriction.end);
  }

  function isValidSubject(subject) {
    return subject && typeof subject.id === "string" && subject.id.length > 0
      && typeof subject.name === "string" && subject.name.trim().length > 0 && subject.name.length <= 70
      && typeof subject.code === "string" && subject.code.trim().length > 0 && subject.code.length <= 20
      && typeof subject.department === "string" && subject.department.trim().length > 0 && subject.department.length <= 50
      && typeof subject.instructor === "string" && subject.instructor.length <= 60
      && Number.isInteger(subject.credits) && subject.credits >= 1 && subject.credits <= 12
      && typeof subject.description === "string" && subject.description.length <= 240
      && colors.includes(subject.color)
      && (subject.periodRestriction === undefined || subject.periodRestriction === null
        || isValidPeriodRestriction(subject.periodRestriction));
  }

  function isValidSubjectsState(state) {
    if (!state || state.version !== 1 || !Array.isArray(state.subjects) || !state.subjects.every(isValidSubject)) return false;
    const ids = new Set(state.subjects.map((subject) => subject.id));
    const codes = new Set(state.subjects.map((subject) => subject.code.trim().toLowerCase()));
    return ids.size === state.subjects.length && codes.size === state.subjects.length;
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

  function isValidResourcesState(state) {
    return state && state.version === 1 && Array.isArray(state.resources)
      && state.resources.every(isValidResource)
      && new Set(state.resources.map((resource) => resource.id)).size === state.resources.length;
  }

  function isValidTime(value) {
    return typeof value === "string" && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)
      && timeToMinutes(value) >= 8 * 60 && timeToMinutes(value) <= 18 * 60
      && timeToMinutes(value) % 15 === 0;
  }

  function isValidScheduleItem(item) {
    return item && typeof item.id === "string" && /^[a-z0-9-]+$/i.test(item.id)
      && typeof item.code === "string" && item.code.trim().length > 0 && item.code.length <= 30
      && typeof item.name === "string" && item.name.trim().length > 0 && item.name.length <= 100
      && Array.isArray(item.days) && item.days.length > 0
      && item.days.every((day) => dayKeys.includes(day)) && new Set(item.days).size === item.days.length
      && isValidTime(item.start) && isValidTime(item.end) && timeToMinutes(item.start) < timeToMinutes(item.end)
      && typeof item.location === "string" && item.location.trim().length > 0 && item.location.length <= 100
      && typeof item.contact === "string" && item.contact.trim().length > 0 && item.contact.length <= 100
      && (item.type === "study" || (item.type === "class" && typeof item.teacherId === "string"
        && Object.prototype.hasOwnProperty.call(teacherSchedules, item.teacherId)));
  }

  function isValidScheduleItems(items) {
    return Array.isArray(items) && items.every(isValidScheduleItem)
      && new Set(items.map((item) => item.id)).size === items.length;
  }

  function isValidScheduleOverride(override, items) {
    if (!override || typeof override.occurrenceId !== "string" || typeof override.day !== "string"
      || !dayKeys.includes(override.day) || typeof override.start !== "string") return false;
    const separator = override.occurrenceId.lastIndexOf("@");
    if (separator <= 0) return false;
    const item = items.find((entry) => entry.id === override.occurrenceId.slice(0, separator));
    const dateKey = override.occurrenceId.slice(separator + 1);
    if (!item || !/^\d{4}-\d{2}-\d{2}$/.test(dateKey) || !/^\d{2}:\d{2}$/.test(override.start)) return false;
    const [year, month, dayOfMonth] = dateKey.split("-").map(Number);
    const sourceDate = new Date(year, month - 1, dayOfMonth);
    if (sourceDate.getFullYear() !== year || sourceDate.getMonth() !== month - 1
      || sourceDate.getDate() !== dayOfMonth) return false;
    const originalDay = dayKeys[(sourceDate.getDay() + 6) % 7];
    if (!item.days.includes(originalDay)) return false;
    const start = timeToMinutes(override.start);
    const duration = timeToMinutes(item.end) - timeToMinutes(item.start);
    return start >= 8 * 60 && start % 15 === 0 && start + duration <= 18 * 60;
  }

  function isValidWeeklyPlacement(placement, items) {
    if (!placement || typeof placement.itemId !== "string" || typeof placement.sourceDayKey !== "string"
      || typeof placement.day !== "string" || typeof placement.start !== "string") return false;
    const item = items.find((entry) => entry.id === placement.itemId && entry.type === "class");
    if (!item || !item.days.includes(placement.sourceDayKey) || !dayKeys.includes(placement.day)
      || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(placement.start)) return false;
    const start = timeToMinutes(placement.start);
    const duration = timeToMinutes(item.end) - timeToMinutes(item.start);
    return start >= 8 * 60 && start % 15 === 0 && start + duration <= 18 * 60;
  }

  function isValidTimetableState(state) {
    if (!state || ![1, 2, 3].includes(state.version)) return false;
    const items = state.version === 3 ? state.scheduleItems : scheduleDefaults;
    if (!isValidScheduleItems(items) || !Array.isArray(state.overrides)
      || !state.overrides.every((override) => isValidScheduleOverride(override, items))
      || new Set(state.overrides.map((override) => override.occurrenceId)).size !== state.overrides.length) return false;
    const placements = state.version >= 2 ? state.weeklyPlacements : [];
    return Array.isArray(placements) && placements.every((placement) => isValidWeeklyPlacement(placement, items))
      && new Set(placements.map((placement) => `${placement.itemId}:${placement.sourceDayKey}`)).size === placements.length;
  }

  function isPercentage(value) {
    return typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 100;
  }

  function isValidPerformanceState(state) {
    return state && state.version === 1 && state.metrics
      && performanceFields.every((field) => isPercentage(state.metrics[field]))
      && typeof state.updatedAt === "string" && !Number.isNaN(Date.parse(state.updatedAt))
      && Array.isArray(state.history) && state.history.length <= 12
      && state.history.every((entry) => entry && /^\d{4}-\d{2}-\d{2}$/.test(entry.date)
        && isPercentage(entry.score));
  }

  function isValidChallengeState(state) {
    return state && [1, 2].includes(state.version) && Array.isArray(state.completedLevels)
      && state.completedLevels.length <= challengeIds.length
      && state.completedLevels.every((id, index) => id === challengeIds[index])
      && (state.version === 1 || typeof state.manualCompletion === "boolean");
  }

  function isValidAssignmentState(state) {
    const assignmentColors = ["purple", "blue", "green"];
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
        && typeof assignment.completed === "boolean" && assignmentColors.includes(assignment.color))
      && new Set(state.assignments.map((assignment) => assignment.id)).size === state.assignments.length;
  }

  function isValidStoredValue(key, value) {
    switch (key) {
      case "campus-classrooms-v1": return isValidClassroomState(value);
      case "campus-groups-sections-v1": return isValidGroupsState(value);
      case "campus-subjects-v1": return isValidSubjectsState(value);
      case "campus-weekly-timetable-v1": return isValidTimetableState(value);
      case "campus-resources-v1": return isValidResourcesState(value);
      case "campus-student-performance-v1": return isValidPerformanceState(value);
      case "campus-school-management-challenges-v1": return isValidChallengeState(value);
      case "campus-dashboard-assignments-v1": return isValidAssignmentState(value);
      default: return false;
    }
  }

  function isValidBackup(backup) {
    const topLevelKeys = ["format", "version", "exportedAt", "data"];
    if (!backup || typeof backup !== "object" || Array.isArray(backup)
      || Object.keys(backup).length !== topLevelKeys.length
      || !topLevelKeys.every((key) => Object.prototype.hasOwnProperty.call(backup, key))
      || backup.format !== "school-planner-backup" || backup.version !== 1
      || typeof backup.exportedAt !== "string" || Number.isNaN(Date.parse(backup.exportedAt))
      || !backup.data || typeof backup.data !== "object" || Array.isArray(backup.data)) return false;
    return Object.keys(backup.data).length === storageKeys.length
      && storageKeys.every((key) => Object.prototype.hasOwnProperty.call(backup.data, key)
        && (backup.data[key] === null || isValidStoredValue(key, backup.data[key])));
  }

  function readCurrentData() {
    const data = {};
    for (const key of storageKeys) {
      let serialized;
      try {
        serialized = window.localStorage.getItem(key);
      } catch (error) {
        throw new Error(`Browser storage could not be read, so the backup was not created.`);
      }
      if (serialized === null) {
        data[key] = null;
        continue;
      }

      let value;
      try {
        value = JSON.parse(serialized);
      } catch (error) {
        throw new Error(`Saved data for ${key} is not valid JSON. Fix or clear it before exporting.`);
      }
      if (!isValidStoredValue(key, value)) {
        throw new Error(`Saved data for ${key} has an unsupported format. Fix or clear it before exporting.`);
      }
      data[key] = value;
    }
    return data;
  }

  function exportBackup() {
    let data;
    try {
      data = readCurrentData();
    } catch (error) {
      console.error("Could not prepare the school planner backup.", error);
      showFeedback(error.message, "error");
      return;
    }

    let objectUrl;
    try {
      const backup = {
        format: "school-planner-backup",
        version: 1,
        exportedAt: new Date().toISOString(),
        data,
      };
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
      if (blob.size > maxBackupBytes) {
        showFeedback("This backup exceeds the 5 MB import limit. Reduce saved data before exporting.", "error");
        return;
      }
      objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = `school-planner-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.append(link);
      link.click();
      link.remove();
      showFeedback("Planner backup downloaded as a JSON file.", "success");
    } catch (error) {
      console.error("Could not download the school planner backup.", error);
      showFeedback("The backup could not be downloaded. Check browser download permissions and try again.", "error");
    } finally {
      if (objectUrl) window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    }
  }

  function replaceStoredData(data) {
    const previousData = {};
    try {
      storageKeys.forEach((key) => {
        previousData[key] = window.localStorage.getItem(key);
      });
    } catch (error) {
      throw new Error("Current planner data could not be read. Nothing was changed.");
    }

    const attemptedKeys = [];
    try {
      storageKeys.forEach((key) => {
        attemptedKeys.push(key);
        if (data[key] === null) window.localStorage.removeItem(key);
        else window.localStorage.setItem(key, JSON.stringify(data[key]));
      });
    } catch (writeError) {
      const rollbackErrors = [];
      attemptedKeys.reverse().forEach((key) => {
        try {
          if (previousData[key] === null) window.localStorage.removeItem(key);
          else window.localStorage.setItem(key, previousData[key]);
        } catch (rollbackError) {
          rollbackErrors.push({ key, error: rollbackError });
        }
      });
      if (rollbackErrors.length) {
        rollbackErrors.forEach(({ key, error }) => console.error(`Could not restore ${key} after a failed backup import.`, error));
        throw new Error("The backup could not be saved, and some previous data could not be restored. Check browser storage immediately.");
      }
      throw new Error("The backup could not be saved. Your previous planner data was restored.");
    }
  }

  async function importBackup(event) {
    const file = event.target.files[0];
    if (!file) return;
    if (file.size > maxBackupBytes) {
      showFeedback("This backup file is too large to import (maximum 5 MB).", "error");
      backupFileInput.value = "";
      return;
    }

    let contents;
    try {
      contents = await file.text();
    } catch (error) {
      console.error("Could not read the selected school planner backup.", error);
      showFeedback("The selected file could not be read. Choose a valid JSON backup and try again.", "error");
      backupFileInput.value = "";
      return;
    }

    let backup;
    try {
      backup = JSON.parse(contents);
    } catch (error) {
      console.error("The selected school planner backup is not valid JSON.", error);
      showFeedback("This file is not valid JSON. Your planner data was not changed.", "error");
      backupFileInput.value = "";
      return;
    }
    if (!isValidBackup(backup)) {
      showFeedback("This file is not a supported School Planner backup or contains invalid data. Your planner data was not changed.", "error");
      backupFileInput.value = "";
      return;
    }
    if (!window.confirm("Loading this backup replaces all saved planner data, including assignments. Continue?")) {
      backupFileInput.value = "";
      return;
    }

    try {
      replaceStoredData(backup.data);
    } catch (error) {
      console.error("Could not load the school planner backup.", error);
      showFeedback(error.message, "error");
      backupFileInput.value = "";
      return;
    }
    showFeedback("Planner backup loaded. The dashboard and saved data have been updated.", "success");
    backupFileInput.value = "";
    window.dispatchEvent(new CustomEvent("campus-data-restored"));
  }

  document.querySelector("#export-backup").addEventListener("click", exportBackup);
  document.querySelector("#choose-backup").addEventListener("click", () => backupFileInput.click());
  backupFileInput.addEventListener("change", importBackup);
})();
