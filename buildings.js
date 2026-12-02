document.documentElement.classList.add("js");

const roomNames = {
  north: ["Lecture Hall A", "Collaborative Classroom", "Seminar Room East", "Seminar Room West", "Faculty Seminar Room", "Lecture Hall B"],
  science: ["Chemistry Lab", "Biology Lab", "Research Lab", "Computer Lab", "Physics Lab", "Environmental Lab"],
  arts: ["Design Studio", "Media Lab", "Photography Studio", "Music Room", "Print Workshop", "Editing Suite"],
  library: ["Quiet Study Room", "Group Study Suite", "Reading Room", "Media Room", "Study Lounge", "Conference Room"],
};

const buildingData = [
  {
    id: "north",
    name: "North Hall",
    category: "Academic building",
    location: "North campus · 120 College Avenue",
    floors: 4,
    roomCount: 18,
    roomPrefix: "N",
    roomsPerFloor: 5,
    statuses: ["in-use", "available", "in-use", "available", "reserved", "in-use", "available", "in-use", "maintenance", "in-use", "available", "in-use", "in-use", "in-use", "in-use", "in-use", "in-use", "in-use"],
    equipment: ["Projector", "Whiteboard", "Lecture capture"],
    theme: "lavender",
  },
  {
    id: "science",
    name: "Science Center",
    category: "Science & technology",
    location: "East campus · 8 Discovery Way",
    floors: 3,
    roomCount: 12,
    roomPrefix: "S",
    roomsPerFloor: 4,
    statuses: ["available", "in-use", "available", "in-use", "maintenance", "available", "in-use", "reserved", "available", "in-use", "in-use", "in-use"],
    equipment: ["Lab benches", "Safety stations", "Projector"],
    theme: "mint",
  },
  {
    id: "arts",
    name: "Arts & Media",
    category: "Creative studios",
    location: "West campus · 42 Gallery Lane",
    floors: 2,
    roomCount: 9,
    roomPrefix: "A",
    roomsPerFloor: 5,
    statuses: ["available", "in-use", "reserved", "in-use", "available", "in-use", "in-use", "in-use", "in-use"],
    equipment: ["Studio lighting", "Audio system", "Projector"],
    theme: "peach",
  },
  {
    id: "library",
    name: "Willow Library",
    category: "Library & study",
    location: "Central campus · 1 University Square",
    floors: 4,
    roomCount: 14,
    roomPrefix: "L",
    roomsPerFloor: 4,
    statuses: ["available", "in-use", "in-use", "reserved", "available", "in-use", "maintenance", "in-use", "in-use", "reserved", "in-use", "in-use", "in-use", "in-use"],
    equipment: ["Display screen", "Whiteboard", "Video conferencing"],
    theme: "blue",
  },
];

const roomTypeOptions = ["Classroom", "Classroom", "Classroom", "Science lab", "Study room", "Lecture hall", "Computer lab"];
const capacityOptions = [24, 28, 32, 36, 18, 48, 20];

buildingData.forEach((building) => {
  building.rooms = building.statuses.map((status, index) => {
    const floor = Math.floor(index / building.roomsPerFloor) + 1;
    const roomSuffix = String((index % building.roomsPerFloor) + 1).padStart(2, "0");
    const roomNumber = `${building.roomPrefix}${floor}${roomSuffix}`;
    const names = roomNames[building.id];

    return {
      id: `${building.id}-${roomNumber}`,
      roomNumber,
      name: names[index] || `Room ${roomNumber.slice(1)}`,
      type: roomTypeOptions[index % roomTypeOptions.length],
      floor,
      capacity: capacityOptions[index % capacityOptions.length],
      status,
      equipment: building.equipment.slice(0, index % 2 === 0 ? 2 : 1),
    };
  });
});

const buildingList = document.querySelector("#building-list");
const roomGrid = document.querySelector("#room-grid");
const roomDetails = document.querySelector("#room-details");
const searchInput = document.querySelector("#building-search");
const roomFilters = document.querySelectorAll(".room-filter");
const roomDialog = document.querySelector("#room-dialog");
const roomForm = document.querySelector("#new-room-form");
const roomNameInput = document.querySelector("#room-name");
const roomNumberInput = document.querySelector("#room-number");
const roomError = document.querySelector("#room-form-error");
const feedback = document.querySelector("#management-feedback");
const deleteRoomDialog = document.querySelector("#delete-room-dialog");
const confirmDeleteButton = document.querySelector("#confirm-delete-room");
const storageKey = "campus-classrooms-v1";
let selectedBuildingId = buildingData[0].id;
let selectedRoomId = null;
let activeRoomFilter = "all";
let editingRoomId = null;
let deletingRoomId = null;
let roomIdSequence = 0;

function getSelectedBuilding() {
  return buildingData.find((building) => building.id === selectedBuildingId);
}

function getStatusLabel(status) {
  return {
    available: "Available",
    "in-use": "In use",
    reserved: "Reserved",
    maintenance: "Maintenance",
  }[status];
}

function showFeedback(message, type) {
  feedback.replaceChildren(document.createTextNode(message));
  feedback.className = `management-feedback feedback-${type}`;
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

function isValidSavedRoom(room) {
  const allowedTypes = ["Classroom", "Science lab", "Lecture hall", "Study room", "Computer lab"];
  const allowedStatuses = ["available", "in-use", "reserved", "maintenance"];
  return room
    && typeof room.id === "string"
    && room.id.length > 0
    && typeof room.name === "string"
    && room.name.trim().length > 0
    && room.name.length <= 70
    && typeof room.roomNumber === "string"
    && room.roomNumber.trim().length > 0
    && room.roomNumber.length <= 16
    && allowedTypes.includes(room.type)
    && Number.isInteger(room.floor)
    && room.floor >= 1
    && room.floor <= 20
    && Number.isInteger(room.capacity)
    && room.capacity >= 1
    && room.capacity <= 500
    && allowedStatuses.includes(room.status)
    && Array.isArray(room.equipment)
    && room.equipment.length <= 10
    && room.equipment.every((item) => typeof item === "string" && item.length <= 60);
}

function isValidSavedState(state) {
  if (!state || state.version !== 1 || !Array.isArray(state.buildings) || state.buildings.length !== buildingData.length) return false;
  const seenBuildingIds = new Set();
  return state.buildings.every((savedBuilding) => {
    if (!savedBuilding || typeof savedBuilding.id !== "string" || seenBuildingIds.has(savedBuilding.id)) return false;
    seenBuildingIds.add(savedBuilding.id);
    if (!buildingData.some((building) => building.id === savedBuilding.id)) return false;
    if (!Number.isInteger(savedBuilding.floors) || savedBuilding.floors < 1 || savedBuilding.floors > 20) return false;
    if (!Array.isArray(savedBuilding.rooms) || !savedBuilding.rooms.every(isValidSavedRoom)) return false;
    const roomIds = new Set(savedBuilding.rooms.map((room) => room.id));
    const roomNumbers = new Set(savedBuilding.rooms.map((room) => room.roomNumber.trim().toLowerCase()));
    const roomNamesInBuilding = new Set(savedBuilding.rooms.map((room) => room.name.trim().toLowerCase()));
    return roomIds.size === savedBuilding.rooms.length
      && roomNumbers.size === savedBuilding.rooms.length
      && roomNamesInBuilding.size === savedBuilding.rooms.length;
  });
}

function loadSavedRooms() {
  let serialized;
  try {
    serialized = window.localStorage.getItem(storageKey);
  } catch (error) {
    console.error("Could not read saved classroom data.", error);
    showFeedback("Your browser blocked access to saved classrooms. Changes in this session may not persist.", "error");
    return;
  }
  if (!serialized) return;

  let savedState;
  try {
    savedState = JSON.parse(serialized);
  } catch (error) {
    console.error("Saved classroom data is not valid JSON.", error);
    showFeedback("Saved classroom data could not be loaded. The sample directory is shown instead.", "error");
    return;
  }
  if (!isValidSavedState(savedState)) {
    console.error("Saved classroom data did not match the expected format.");
    showFeedback("Saved classroom data has an unsupported format. The sample directory is shown instead.", "error");
    return;
  }

  savedState.buildings.forEach((savedBuilding) => {
    const building = buildingData.find((item) => item.id === savedBuilding.id);
    building.rooms = savedBuilding.rooms;
    building.floors = Math.max(savedBuilding.floors, ...building.rooms.map((room) => room.floor), 1);
  });
}

function persistBuildingRooms(building, rooms) {
  const floors = Math.max(building.floors, ...rooms.map((room) => room.floor), 1);
  const savedState = {
    version: 1,
    buildings: buildingData.map((item) => ({
      id: item.id,
      floors: item.id === building.id ? floors : item.floors,
      rooms: item.id === building.id ? rooms : item.rooms,
    })),
  };

  try {
    window.localStorage.setItem(storageKey, JSON.stringify(savedState));
  } catch (error) {
    console.error("Could not save classroom changes.", error);
    showFeedback("Classroom changes could not be saved in this browser. Check storage availability and try again.", "error");
    return false;
  }

  building.rooms = rooms;
  building.floors = floors;
  return true;
}

function getFilteredBuildings(query) {
  if (!query) return buildingData;
  return buildingData.filter((building) => {
    const buildingText = `${building.name} ${building.category} ${building.location}`.toLowerCase();
    const matchingRoom = building.rooms.some((room) => `${room.name} ${room.roomNumber} ${room.type}`.toLowerCase().includes(query));
    return buildingText.includes(query) || matchingRoom;
  });
}

function getFilteredRooms(building, query) {
  const buildingMatchesQuery = query && `${building.name} ${building.category}`.toLowerCase().includes(query);
  return building.rooms.filter((room) => {
    const matchesText = !query || buildingMatchesQuery || `${room.name} ${room.roomNumber} ${room.type} ${room.floor}`.toLowerCase().includes(query);
    const matchesStatus = activeRoomFilter === "all" || room.status === activeRoomFilter;
    return matchesText && matchesStatus;
  });
}

function renderDirectory() {
  const query = searchInput.value.trim().toLowerCase();
  const filteredBuildings = getFilteredBuildings(query);
  document.querySelector("#directory-count").textContent = String(filteredBuildings.length).padStart(2, "0");
  buildingList.replaceChildren();

  if (!filteredBuildings.length) {
    const empty = document.createElement("p");
    empty.className = "directory-empty";
    empty.textContent = "No buildings or rooms match your search.";
    buildingList.append(empty);
    return;
  }

  if (!filteredBuildings.some((building) => building.id === selectedBuildingId)) {
    selectedBuildingId = filteredBuildings[0].id;
    selectedRoomId = null;
  }

  filteredBuildings.forEach((building, index) => {
    const availableCount = building.rooms.filter((room) => room.status === "available").length;
    const button = document.createElement("button");
    button.className = `building-card${building.id === selectedBuildingId ? " selected" : ""}`;
    button.type = "button";
    button.dataset.buildingId = building.id;
    button.setAttribute("aria-pressed", String(building.id === selectedBuildingId));
    button.setAttribute("aria-label", `${building.name}, ${building.rooms.length} rooms, ${availableCount} available`);

    const icon = document.createElement("span");
    icon.className = `building-icon building-icon-${building.theme}`;
    icon.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20.5h16M6.5 20.5V8l5.5-4 5.5 4v12.5M9 10.5h1.5M14 10.5h1M9 14h1.5M14 14h1M10 20.5v-3h4v3"/></svg>';

    const copy = document.createElement("span");
    copy.className = "building-card-copy";
    const name = document.createElement("strong");
    name.textContent = building.name;
    const subtitle = document.createElement("small");
    subtitle.textContent = `${building.rooms.length} rooms · ${building.floors} floors`;
    copy.append(name, subtitle);

    const count = document.createElement("span");
    count.className = "building-available";
    count.textContent = String(availableCount);
    count.setAttribute("aria-label", `${availableCount} available`);

    button.append(icon, copy, count);
    button.addEventListener("click", () => {
      selectedBuildingId = building.id;
      selectedRoomId = null;
      render();
    });
    buildingList.append(button);
    if (index < filteredBuildings.length - 1) {
      const divider = document.createElement("span");
      divider.className = "building-divider";
      divider.setAttribute("aria-hidden", "true");
      buildingList.append(divider);
    }
  });
}

function createRoomCard(room, selected) {
  const button = document.createElement("button");
  button.className = `room-card${selected ? " selected" : ""}`;
  button.type = "button";
  button.dataset.roomId = room.id;
  button.setAttribute("aria-pressed", String(selected));
  button.setAttribute("aria-label", `${room.name}, ${room.roomNumber}, ${getStatusLabel(room.status)}`);

  const header = document.createElement("span");
  header.className = "room-card-header";
  const roomIcon = document.createElement("span");
  roomIcon.className = `room-type-icon room-type-${room.type.toLowerCase().replace(/[^a-z]+/g, "-")}`;
  roomIcon.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M8 8h2v2H8zM14 8h2v2h-2zM8 14h2v2H8zM14 14h2v2h-2z"/></svg>';
  const status = document.createElement("span");
  status.className = `room-status status-${room.status}`;
  status.textContent = getStatusLabel(room.status);
  header.append(roomIcon, status);

  const name = document.createElement("strong");
  name.className = "room-card-name";
  name.textContent = room.name;
  const number = document.createElement("span");
  number.className = "room-card-number";
  number.textContent = `${room.roomNumber} · Floor ${room.floor}`;
  const footer = document.createElement("span");
  footer.className = "room-card-footer";
  footer.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3"/><path d="M3.5 19v-1.5a5.5 5.5 0 0 1 11 0V19h-11Z"/></svg><span>${room.capacity} seats</span><span class="room-card-arrow" aria-hidden="true">↗</span>`;
  button.append(header, name, number, footer);
  button.addEventListener("click", () => {
    selectedRoomId = room.id;
    renderRooms();
  });
  return button;
}

function renderRoomDetails(building, room) {
  roomDetails.replaceChildren();
  if (!room) {
    const empty = document.createElement("p");
    empty.className = "details-empty";
    empty.textContent = "Choose a classroom to see its details.";
    roomDetails.append(empty);
    return;
  }

  const top = document.createElement("div");
  top.className = "details-top";
  const eyebrow = document.createElement("span");
  eyebrow.className = "details-kicker";
  eyebrow.textContent = "ROOM DETAILS";
  const closeIcon = document.createElement("span");
  closeIcon.className = `details-room-icon building-icon-${building.theme}`;
  closeIcon.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20.5h16M6.5 20.5V8l5.5-4 5.5 4v12.5M9 10.5h1.5M14 10.5h1M9 14h1.5M14 14h1"/></svg>';
  top.append(eyebrow, closeIcon);

  const name = document.createElement("h3");
  name.textContent = room.name;
  const code = document.createElement("p");
  code.className = "details-room-code";
  code.textContent = `${room.roomNumber} · ${building.name}`;

  const status = document.createElement("span");
  status.className = `details-status status-${room.status}`;
  const statusDot = document.createElement("i");
  statusDot.setAttribute("aria-hidden", "true");
  status.append(statusDot, document.createTextNode(`${getStatusLabel(room.status)}${room.status === "available" ? " right now" : ""}`));

  const facts = document.createElement("div");
  facts.className = "room-facts";
  [
    ["Room type", room.type],
    ["Floor", `${room.floor}${room.floor === 1 ? "st" : room.floor === 2 ? "nd" : room.floor === 3 ? "rd" : "th"} floor`],
    ["Capacity", `${room.capacity} seats`],
  ].forEach(([label, value]) => {
    const row = document.createElement("div");
    row.className = "room-fact";
    const key = document.createElement("span");
    key.textContent = label;
    const fact = document.createElement("strong");
    fact.textContent = value;
    row.append(key, fact);
    facts.append(row);
  });

  const equipmentTitle = document.createElement("p");
  equipmentTitle.className = "equipment-title";
  equipmentTitle.textContent = "IN THIS ROOM";
  const equipment = document.createElement("div");
  equipment.className = "equipment-list";
  room.equipment.forEach((item) => {
    const tag = document.createElement("span");
    tag.textContent = item;
    equipment.append(tag);
  });

  const actions = document.createElement("div");
  actions.className = "room-management-actions";
  const editButton = document.createElement("button");
  editButton.className = "edit-room-button";
  editButton.type = "button";
  editButton.textContent = "Edit room";
  editButton.addEventListener("click", () => openRoomDialog(room.id));
  const deleteButton = document.createElement("button");
  deleteButton.className = "delete-room-button";
  deleteButton.type = "button";
  deleteButton.textContent = "Delete";
  deleteButton.addEventListener("click", () => openDeleteRoomDialog(room.id));
  actions.append(editButton, deleteButton);

  const note = document.createElement("p");
  note.className = "details-note";
  note.textContent = room.status === "available"
    ? "This space is open and ready for your next class or study session."
    : room.status === "maintenance"
      ? "This room is temporarily unavailable while campus services complete maintenance."
      : "Check your class schedule for the next available time in this room.";

  roomDetails.append(top, name, code, status, facts, equipmentTitle, equipment, actions, note);
}

function renderRooms() {
  const building = getSelectedBuilding();
  const query = searchInput.value.trim().toLowerCase();
  const rooms = getFilteredRooms(building, query);
  const availableCount = building.rooms.filter((room) => room.status === "available").length;
  const inUseCount = building.rooms.filter((room) => room.status === "in-use").length;
  document.querySelector("#rooms-subtitle").textContent = `${rooms.length} ${rooms.length === 1 ? "space" : "spaces"} in ${building.name}`;
  document.querySelector("#all-room-count").textContent = String(building.rooms.length);
  document.querySelector('[data-room-filter="available"]').textContent = `Available ${availableCount}`;
  document.querySelector('[data-room-filter="in-use"]').textContent = `In use ${inUseCount}`;
  roomGrid.replaceChildren();

  if (!rooms.length) {
    const empty = document.createElement("p");
    empty.className = "rooms-empty";
    empty.textContent = query ? "No rooms in this building match your search." : "No rooms match this filter.";
    roomGrid.append(empty);
    renderRoomDetails(building, null);
    return;
  }

  if (!rooms.some((room) => room.id === selectedRoomId)) {
    selectedRoomId = rooms.find((room) => room.status === "available")?.id || rooms[0].id;
  }
  rooms.forEach((room) => roomGrid.append(createRoomCard(room, room.id === selectedRoomId)));
  renderRoomDetails(building, rooms.find((room) => room.id === selectedRoomId));
}

function renderBuildingOverview() {
  const building = getSelectedBuilding();
  document.querySelector("#building-kicker").textContent = building.category.toUpperCase();
  document.querySelector("#building-name").textContent = building.name;
  document.querySelector("#building-location").textContent = building.location;
  document.querySelector("#building-floors").textContent = `${building.floors} ${building.floors === 1 ? "floor" : "floors"}`;
  document.querySelector("#building-room-count").textContent = `${building.rooms.length} learning spaces`;
  document.querySelector(".building-hero").className = `building-hero hero-${building.theme}`;
  document.querySelector("#dialog-building-name").textContent = building.name;
  document.querySelector("#room-floor").max = String(Math.max(building.floors, 1));
  document.querySelector("#room-floor").value = String(Math.min(2, building.floors));
  document.querySelector("#room-total").textContent = String(buildingData.reduce((total, item) => total + item.rooms.length, 0));
  document.querySelector("#building-total").textContent = String(buildingData.length);
  document.querySelector("#floor-count-summary").textContent = `Across ${buildingData.reduce((total, item) => total + item.floors, 0)} floors`;
  document.querySelector("#available-total").textContent = String(buildingData.reduce((total, item) => total + item.rooms.filter((room) => room.status === "available").length, 0));
  document.querySelector("#available-summary").textContent = `${document.querySelector("#available-total").textContent} open now`;
  document.querySelector("#capacity-total").textContent = buildingData
    .reduce((total, item) => total + item.rooms.reduce((buildingTotal, room) => buildingTotal + room.capacity, 0), 0)
    .toLocaleString("en");
  document.querySelector("#directory-count").textContent = String(getFilteredBuildings(searchInput.value.trim().toLowerCase()).length).padStart(2, "0");
}

function render() {
  renderBuildingOverview();
  renderDirectory();
  renderRooms();
}

function openRoomDialog(roomId) {
  const building = getSelectedBuilding();
  const room = roomId ? building.rooms.find((item) => item.id === roomId) : null;
  if (roomId && !room) {
    showFeedback("That classroom could not be found. Refresh the directory and try again.", "error");
    return;
  }

  editingRoomId = room ? room.id : null;
  roomForm.reset();
  roomError.hidden = true;
  document.querySelector("#room-dialog-title").textContent = room ? "Edit classroom" : "Add a classroom";
  const context = document.querySelector(".dialog-context");
  const dialogBuildingName = document.querySelector("#dialog-building-name");
  dialogBuildingName.textContent = building.name;
  context.replaceChildren(
    document.createTextNode(room ? `Update the details for ${room.roomNumber} in ` : "Add a learning space to "),
    dialogBuildingName,
    document.createTextNode("."),
  );
  document.querySelector("#save-room-label").textContent = room ? "Save changes" : "Add classroom";
  document.querySelector("#room-floor").max = "20";
  document.querySelector("#room-floor").value = String(Math.min(room ? room.floor : 2, 20));
  if (room) {
    roomNameInput.value = room.name;
    roomNumberInput.value = room.roomNumber;
    document.querySelector("#room-type").value = room.type;
    document.querySelector("#room-status").value = room.status;
    document.querySelector("#room-floor").value = String(room.floor);
    document.querySelector("#room-capacity").value = String(room.capacity);
    document.querySelector("#room-equipment").value = room.equipment.join(", ");
  }
  roomDialog.showModal();
  roomNameInput.focus();
}

function openDeleteRoomDialog(roomId) {
  const building = getSelectedBuilding();
  const room = building.rooms.find((item) => item.id === roomId);
  if (!room) {
    showFeedback("That classroom could not be found. Refresh the directory and try again.", "error");
    return;
  }

  deletingRoomId = room.id;
  document.querySelector("#delete-room-name").textContent = `${room.name} (${room.roomNumber})`;
  document.querySelector("#delete-building-name").textContent = building.name;
  deleteRoomDialog.showModal();
}

document.querySelector("#open-room-dialog").addEventListener("click", () => openRoomDialog());

roomDialog.addEventListener("click", (event) => {
  if (event.target === roomDialog) roomDialog.close();
});

deleteRoomDialog.addEventListener("click", (event) => {
  if (event.target === deleteRoomDialog) deleteRoomDialog.close();
});

document.querySelector("#cancel-delete-room").addEventListener("click", () => deleteRoomDialog.close());

confirmDeleteButton.addEventListener("click", () => {
  const building = getSelectedBuilding();
  const room = building.rooms.find((item) => item.id === deletingRoomId);
  if (!room) {
    deleteRoomDialog.close();
    showFeedback("That classroom could not be found. Refresh the directory and try again.", "error");
    return;
  }

  const rooms = building.rooms.filter((item) => item.id !== room.id);
  if (!persistBuildingRooms(building, rooms)) return;
  selectedRoomId = null;
  deletingRoomId = null;
  deleteRoomDialog.close();
  render();
  showFeedback(`${room.name} was removed from ${building.name}.`, "success");
});

roomFilters.forEach((button) => {
  button.addEventListener("click", () => {
    activeRoomFilter = button.dataset.roomFilter;
    roomFilters.forEach((filterButton) => {
      filterButton.classList.toggle("active", filterButton === button);
    });
    renderRooms();
  });
});

searchInput.addEventListener("input", () => {
  const query = searchInput.value.trim().toLowerCase();
  const matches = getFilteredBuildings(query);
  if (matches.length && !matches.some((building) => building.id === selectedBuildingId)) {
    selectedBuildingId = matches[0].id;
    selectedRoomId = null;
  }
  render();
});

document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
    event.preventDefault();
    searchInput.focus();
  }
});

roomForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!roomForm.reportValidity()) return;

  const formData = new FormData(roomForm);
  const building = getSelectedBuilding();
  const roomName = String(formData.get("name")).trim();
  const roomNumber = String(formData.get("number")).trim();
  const equipment = String(formData.get("equipment")).split(",").map((item) => item.trim()).filter(Boolean);
  if (equipment.length > 10 || equipment.some((item) => item.length > 60)) {
    roomError.hidden = false;
    roomError.textContent = "Enter up to 10 equipment items, each 60 characters or fewer.";
    document.querySelector("#room-equipment").focus();
    return;
  }

  const normalizedName = roomName.toLowerCase();
  const normalizedNumber = roomNumber.toLowerCase();
  const duplicateName = building.rooms.some((room) => room.id !== editingRoomId
    && [room.name.toLowerCase(), room.roomNumber.toLowerCase()].includes(normalizedName));
  const duplicateNumber = building.rooms.some((room) => room.id !== editingRoomId
    && [room.name.toLowerCase(), room.roomNumber.toLowerCase()].includes(normalizedNumber));
  if (duplicateName || duplicateNumber) {
    roomError.hidden = false;
    roomError.textContent = "A classroom with that name or number already exists in this building.";
    (duplicateName ? roomNameInput : roomNumberInput).focus();
    return;
  }

  const existingRoom = building.rooms.find((room) => room.id === editingRoomId);
  const room = {
    id: existingRoom ? existingRoom.id : `${building.id}-room-${Date.now()}-${++roomIdSequence}`,
    roomNumber,
    name: roomName,
    type: String(formData.get("type")),
    floor: Number(formData.get("floor")),
    capacity: Number(formData.get("capacity")),
    status: String(formData.get("status")),
    equipment,
  };
  const rooms = existingRoom
    ? building.rooms.map((item) => item.id === existingRoom.id ? room : item)
    : [...building.rooms, room];
  if (!persistBuildingRooms(building, rooms)) return;
  selectedRoomId = room.id;
  roomForm.reset();
  roomDialog.close();
  render();
  showFeedback(`${room.name} ${existingRoom ? "was updated" : "was added"} in ${building.name}.`, "success");
});

loadSavedRooms();
render();
