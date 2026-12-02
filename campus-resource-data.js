(() => {
  const initialResources = [
    { id: "projector-north-101", type: "equipment", name: "Lecture hall projector", category: "Audio/visual", quantity: 1, unit: "unit", buildingId: "north", roomId: "north-N101", notes: "Ceiling-mounted projector." },
    { id: "laptop-cart-north-102", type: "equipment", name: "Chromebook cart", category: "Computers", quantity: 24, unit: "laptops", buildingId: "north", roomId: "north-N102", notes: "Shared student devices." },
    { id: "microscope-kit-science-102", type: "equipment", name: "Student microscope set", category: "Lab equipment", quantity: 12, unit: "microscopes", buildingId: "science", roomId: "science-S102", notes: "" },
    { id: "camera-kit-arts-101", type: "equipment", name: "Digital camera kit", category: "Media equipment", quantity: 6, unit: "kits", buildingId: "arts", roomId: "arts-A101", notes: "Includes camera and lens." },
    { id: "safety-goggles-science-102", type: "supply", name: "Safety goggles", category: "Lab safety", quantity: 30, unit: "pairs", buildingId: "science", roomId: "science-S102", notes: "" },
    { id: "whiteboard-markers-north-102", type: "supply", name: "Whiteboard markers", category: "Classroom supplies", quantity: 18, unit: "markers", buildingId: "north", roomId: "north-N102", notes: "Assorted colors." },
    { id: "photo-paper-arts-101", type: "supply", name: "Photo paper", category: "Art supplies", quantity: 12, unit: "packs", buildingId: "arts", roomId: "arts-A101", notes: "" },
    { id: "printer-paper-library-101", type: "supply", name: "Printer paper", category: "Office supplies", quantity: 20, unit: "reams", buildingId: "library", roomId: "library-L101", notes: "" },
  ];

  window.CAMPUS_INITIAL_RESOURCES = initialResources;
})();
