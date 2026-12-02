(() => {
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

window.CAMPUS_BUILDINGS = buildingData;
})();
