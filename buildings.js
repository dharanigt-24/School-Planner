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
const roomNameInput = document.querySelector("#room-number");
const roomError = document.querySelector("#room-form-error");
let selectedBuildingId = buildingData[0].id;
let selectedRoomId = null;
let activeRoomFilter = "all";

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

  const note = document.createElement("p");
  note.className = "details-note";
  note.textContent = room.status === "available"
    ? "This space is open and ready for your next class or study session."
    : room.status === "maintenance"
      ? "This room is temporarily unavailable while campus services complete maintenance."
      : "Check your class schedule for the next available time in this room.";

  roomDetails.append(top, name, code, status, facts, equipmentTitle, equipment, note);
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

document.querySelector("#open-room-dialog").addEventListener("click", () => {
  roomError.hidden = true;
  roomDialog.showModal();
  roomNameInput.focus();
});

roomDialog.addEventListener("click", (event) => {
  if (event.target === roomDialog) roomDialog.close();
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
  const roomNumber = String(formData.get("name")).trim();
  const duplicate = building.rooms.some((room) => room.roomNumber.toLowerCase() === roomNumber.toLowerCase() || room.name.toLowerCase() === roomNumber.toLowerCase());
  if (duplicate) {
    roomError.hidden = false;
    roomError.textContent = "A room with that name or number already exists in this building.";
    roomNameInput.focus();
    return;
  }

  const room = {
    id: `${building.id}-room-${Date.now()}`,
    roomNumber,
    name: roomNumber,
    type: String(formData.get("type")),
    floor: Number(formData.get("floor")),
    capacity: Number(formData.get("capacity")),
    status: "available",
    equipment: String(formData.get("equipment")).split(",").map((item) => item.trim()).filter(Boolean),
  };
  building.rooms.push(room);
  building.floors = Math.max(building.floors, room.floor);
  selectedRoomId = room.id;
  roomForm.reset();
  roomDialog.close();
  render();
});

render();
