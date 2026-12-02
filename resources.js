document.documentElement.classList.add("js");

const resourceStorageKey = "campus-resources-v1";
const classroomStorageKey = "campus-classrooms-v1";
const buildingData = window.CAMPUS_BUILDINGS;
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

const resourceGrid = document.querySelector("#resource-grid");
const resourceSearch = document.querySelector("#resource-search");
const resourceFeedback = document.querySelector("#resources-feedback");
const resourceDialog = document.querySelector("#resource-dialog");
const resourceForm = document.querySelector("#resource-form");
const resourceFormError = document.querySelector("#resource-form-error");
const resourceDeleteDialog = document.querySelector("#resource-delete-dialog");
const resourceBuildingSelect = document.querySelector("#resource-building");
const resourceRoomSelect = document.querySelector("#resource-room");
let resources = initialResources.map((resource) => ({ ...resource }));
let activeResourceFilter = "all";
let editingResourceId = null;
let deletingResourceId = null;
let resourceIdSequence = 0;

function showResourceFeedback(message, type) {
  resourceFeedback.textContent = message;
  resourceFeedback.className = `resources-feedback feedback-${type}`;
  resourceFeedback.hidden = false;
}

function isValidCampusDirectory(state) {
  if (!state || state.version !== 1 || !Array.isArray(state.buildings) || state.buildings.length !== buildingData.length) return false;
  const seenBuildingIds = new Set();
  return state.buildings.every((savedBuilding) => {
    if (!savedBuilding || typeof savedBuilding.id !== "string" || seenBuildingIds.has(savedBuilding.id)
      || !buildingData.some((building) => building.id === savedBuilding.id)
      || !Array.isArray(savedBuilding.rooms)) return false;
    seenBuildingIds.add(savedBuilding.id);
    const roomIds = new Set();
    return savedBuilding.rooms.every((room) => {
      if (!room || typeof room.id !== "string" || !room.id.trim()
        || typeof room.roomNumber !== "string" || !room.roomNumber.trim()
        || typeof room.name !== "string" || !room.name.trim()
        || roomIds.has(room.id)) return false;
      roomIds.add(room.id);
      return true;
    });
  }) && seenBuildingIds.size === buildingData.length;
}

function loadCampusDirectory() {
  let serialized;
  try {
    serialized = window.localStorage.getItem(classroomStorageKey);
  } catch (error) {
    console.error("Could not read the campus classroom directory for resource locations.", error);
    showResourceFeedback("The saved classroom directory could not be read. Default room locations are shown.", "error");
    return;
  }
  if (!serialized) return;

  let saved;
  try {
    saved = JSON.parse(serialized);
  } catch (error) {
    console.error("Saved classroom directory data is not valid JSON.", error);
    showResourceFeedback("The saved classroom directory is invalid. Default room locations are shown.", "error");
    return;
  }
  if (!isValidCampusDirectory(saved)) {
    console.error("Saved classroom directory data did not match the expected format.");
    showResourceFeedback("The saved classroom directory has an unsupported format. Default room locations are shown.", "error");
    return;
  }
  saved.buildings.forEach((savedBuilding) => {
    const building = buildingData.find((entry) => entry.id === savedBuilding.id);
    building.rooms = savedBuilding.rooms.map((room) => ({ ...room }));
  });
}

function isValidResource(resource) {
  return resource && typeof resource.id === "string" && /^[a-z0-9-]+$/i.test(resource.id)
    && ["equipment", "supply"].includes(resource.type)
    && typeof resource.name === "string" && resource.name.trim().length > 0 && resource.name.length <= 80
    && typeof resource.category === "string" && resource.category.trim().length > 0 && resource.category.length <= 50
    && Number.isInteger(resource.quantity) && resource.quantity >= 0 && resource.quantity <= 100000
    && typeof resource.unit === "string" && resource.unit.trim().length > 0 && resource.unit.length <= 24
    && (resource.buildingId == null || buildingData.some((building) => building.id === resource.buildingId))
    && (resource.roomId == null || (typeof resource.roomId === "string" && resource.buildingId != null))
    && typeof resource.notes === "string" && resource.notes.length <= 250;
}

function isValidResourceState(state) {
  return state && state.version === 1 && Array.isArray(state.resources)
    && state.resources.every(isValidResource)
    && new Set(state.resources.map((resource) => resource.id)).size === state.resources.length;
}

function loadResources() {
  let serialized;
  try {
    serialized = window.localStorage.getItem(resourceStorageKey);
  } catch (error) {
    console.error("Could not read saved school resources.", error);
    showResourceFeedback("Saved resources could not be read. Sample inventory is shown; changes may not persist.", "error");
    return;
  }
  if (!serialized) return;

  let saved;
  try {
    saved = JSON.parse(serialized);
  } catch (error) {
    console.error("Saved resource data is not valid JSON.", error);
    showResourceFeedback("Saved resource data is invalid. Sample inventory is shown instead.", "error");
    return;
  }
  if (!isValidResourceState(saved)) {
    console.error("Saved resource data did not match the expected format.");
    showResourceFeedback("Saved resource data has an unsupported format. Sample inventory is shown instead.", "error");
    return;
  }
  resources = saved.resources.map((resource) => ({ ...resource }));
}

function persistResources(nextResources, errorMessage) {
  try {
    window.localStorage.setItem(resourceStorageKey, JSON.stringify({
      version: 1,
      resources: nextResources,
    }));
  } catch (error) {
    console.error("Could not save school resources.", error);
    showResourceFeedback(errorMessage, "error");
    return false;
  }
  resources = nextResources;
  return true;
}

function getBuilding(buildingId) {
  return buildingData.find((building) => building.id === buildingId);
}

function getResourceLocation(resource) {
  const building = getBuilding(resource.buildingId);
  if (!building) return "Unassigned";
  if (!resource.roomId) return building.name;
  const room = building.rooms.find((entry) => entry.id === resource.roomId);
  return room ? `${building.name} · ${room.roomNumber} ${room.name}` : `${building.name} · Room no longer listed`;
}

function getFilteredResources() {
  const query = resourceSearch.value.trim().toLowerCase();
  return resources.filter((resource) => {
    const matchesType = activeResourceFilter === "all" || resource.type === activeResourceFilter;
    const searchText = `${resource.name} ${resource.category} ${resource.unit} ${getResourceLocation(resource)} ${resource.notes}`.toLowerCase();
    return matchesType && (!query || searchText.includes(query));
  }).sort((first, second) => first.name.localeCompare(second.name));
}

function createResourceCard(resource) {
  const card = document.createElement("article");
  card.className = "resource-card";

  const header = document.createElement("div");
  header.className = "resource-card-header";
  const kind = document.createElement("span");
  kind.className = `resource-type-label${resource.type === "supply" ? " supply" : ""}`;
  kind.textContent = resource.type === "equipment" ? "Equipment" : "Supply";
  const category = document.createElement("span");
  category.className = "resource-card-category";
  category.textContent = resource.category;
  header.append(kind, category);

  const name = document.createElement("h3");
  name.textContent = resource.name;
  const quantity = document.createElement("div");
  quantity.className = "resource-card-meta";
  const quantityValue = document.createElement("strong");
  quantityValue.textContent = resource.quantity.toLocaleString("en");
  const quantityUnit = document.createElement("span");
  quantityUnit.textContent = `${resource.unit} on hand`;
  quantity.append(quantityValue, quantityUnit);

  const location = document.createElement("div");
  location.className = "resource-card-location";
  const locationLabel = document.createElement("span");
  locationLabel.textContent = "Assigned location";
  const locationValue = document.createElement("strong");
  locationValue.textContent = getResourceLocation(resource);
  location.append(locationLabel, locationValue);

  card.append(header, name, quantity, location);
  if (resource.notes) {
    const notes = document.createElement("p");
    notes.className = "resource-card-notes";
    notes.textContent = resource.notes;
    card.append(notes);
  }

  const actions = document.createElement("div");
  actions.className = "resource-card-actions";
  const editButton = document.createElement("button");
  editButton.type = "button";
  editButton.textContent = "Edit";
  editButton.setAttribute("aria-label", `Edit ${resource.name}`);
  editButton.addEventListener("click", () => openResourceDialog(resource.id));
  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "resource-delete-button";
  deleteButton.textContent = "Delete";
  deleteButton.setAttribute("aria-label", `Delete ${resource.name}`);
  deleteButton.addEventListener("click", () => openResourceDeleteDialog(resource.id));
  actions.append(editButton, deleteButton);
  card.append(actions);
  return card;
}

function renderSummary() {
  document.querySelector("#resource-total").textContent = String(resources.length);
  document.querySelector("#equipment-total").textContent = String(resources.filter((resource) => resource.type === "equipment").length);
  document.querySelector("#supply-total").textContent = String(resources.filter((resource) => resource.type === "supply").length);
  document.querySelector("#assigned-total").textContent = String(resources.filter((resource) => resource.buildingId).length);
}

function renderResources() {
  const filtered = getFilteredResources();
  const filterLabel = activeResourceFilter === "all" ? "resources" : activeResourceFilter === "supply" ? "supplies" : "equipment";
  document.querySelector("#resources-count").textContent = `${filtered.length} ${filtered.length === 1 ? "record" : "records"} · ${filterLabel}`;
  resourceGrid.replaceChildren();
  if (!filtered.length) {
    const empty = document.createElement("p");
    empty.className = "resources-empty";
    empty.textContent = resources.length ? "No resources match your search or filter." : "Your inventory is empty. Add a resource to get started.";
    resourceGrid.append(empty);
    return;
  }
  resourceGrid.append(...filtered.map(createResourceCard));
}

function render() {
  renderSummary();
  renderResources();
}

function populateBuildingSelect(selectedBuildingId = "") {
  const unassigned = document.createElement("option");
  unassigned.value = "";
  unassigned.textContent = "Unassigned";
  resourceBuildingSelect.replaceChildren(unassigned, ...buildingData.map((building) => {
    const option = document.createElement("option");
    option.value = building.id;
    option.textContent = building.name;
    return option;
  }));
  resourceBuildingSelect.value = selectedBuildingId || "";
}

function populateRoomSelect(buildingId, selectedRoomId = "") {
  const none = document.createElement("option");
  none.value = "";
  none.textContent = buildingId ? "No room assigned" : "Select a building first";
  const building = getBuilding(buildingId);
  const roomOptions = (building?.rooms || []).slice()
    .sort((first, second) => first.roomNumber.localeCompare(second.roomNumber))
    .map((room) => {
      const option = document.createElement("option");
      option.value = room.id;
      option.textContent = `${room.roomNumber} · ${room.name}`;
      return option;
    });
  if (selectedRoomId && !roomOptions.some((option) => option.value === selectedRoomId)) {
    const unavailable = document.createElement("option");
    unavailable.value = selectedRoomId;
    unavailable.textContent = "Previously assigned room (not in directory)";
    roomOptions.unshift(unavailable);
  }
  resourceRoomSelect.replaceChildren(none, ...roomOptions);
  resourceRoomSelect.disabled = !buildingId;
  resourceRoomSelect.value = selectedRoomId || "";
}

function clearResourceFormError() {
  resourceFormError.textContent = "";
  resourceFormError.hidden = true;
  resourceForm.querySelectorAll("input, select, textarea").forEach((field) => field.setCustomValidity(""));
}

function showResourceFormError(message) {
  resourceFormError.textContent = message;
  resourceFormError.hidden = false;
}

function openResourceDialog(resourceId = null) {
  const resource = resourceId ? resources.find((entry) => entry.id === resourceId) : null;
  if (resourceId && !resource) {
    showResourceFeedback("That resource could not be found. Refresh the inventory and try again.", "error");
    return;
  }
  editingResourceId = resource?.id || null;
  resourceForm.reset();
  clearResourceFormError();
  document.querySelector("#resource-dialog-title").textContent = resource ? "Edit resource" : "Add a resource";
  document.querySelector("#resource-type").value = resource?.type || "equipment";
  document.querySelector("#resource-name").value = resource?.name || "";
  document.querySelector("#resource-category").value = resource?.category || "";
  document.querySelector("#resource-quantity").value = String(resource?.quantity ?? 1);
  document.querySelector("#resource-unit").value = resource?.unit || "units";
  document.querySelector("#resource-notes").value = resource?.notes || "";
  populateBuildingSelect(resource?.buildingId || "");
  populateRoomSelect(resource?.buildingId || "", resource?.roomId || "");
  resourceDialog.querySelector('[type="submit"]').textContent = resource ? "Save changes" : "Save resource";
  resourceDialog.showModal();
  document.querySelector("#resource-name").focus();
}

function createResourceId() {
  let id;
  do {
    resourceIdSequence += 1;
    id = `resource-${Date.now()}-${resourceIdSequence}`;
  } while (resources.some((resource) => resource.id === id));
  return id;
}

function saveResource(event) {
  event.preventDefault();
  clearResourceFormError();
  const nameInput = document.querySelector("#resource-name");
  const categoryInput = document.querySelector("#resource-category");
  const unitInput = document.querySelector("#resource-unit");
  [[nameInput, "Enter a resource name."], [categoryInput, "Enter a category."], [unitInput, "Enter a unit for this quantity."]]
    .some(([field, message]) => {
      if (field.value.trim()) return false;
      field.setCustomValidity(message);
      showResourceFormError(message);
      field.reportValidity();
      return true;
    });
  if (!resourceForm.reportValidity()) return;

  const buildingId = resourceBuildingSelect.value || null;
  const roomId = resourceRoomSelect.value || null;
  const building = getBuilding(buildingId);
  if (roomId && (!building || !building.rooms.some((room) => room.id === roomId))) {
    showResourceFormError("The assigned room is no longer in the directory. Choose another room or clear the room assignment.");
    resourceRoomSelect.focus();
    return;
  }
  const resource = {
    id: editingResourceId || createResourceId(),
    type: document.querySelector("#resource-type").value,
    name: nameInput.value.trim(),
    category: categoryInput.value.trim(),
    quantity: Number(document.querySelector("#resource-quantity").value),
    unit: unitInput.value.trim(),
    buildingId,
    roomId,
    notes: document.querySelector("#resource-notes").value.trim(),
  };
  if (!isValidResource(resource)) {
    showResourceFormError("Check the resource type, quantity, and location details.");
    return;
  }

  const previous = resources.find((entry) => entry.id === editingResourceId);
  const nextResources = previous
    ? resources.map((entry) => entry.id === resource.id ? resource : entry)
    : [...resources, resource];
  if (!isValidResourceState({ version: 1, resources: nextResources })) {
    showResourceFormError("This resource could not be validated. Check its details and try again.");
    return;
  }
  if (!persistResources(nextResources, "Resource changes could not be saved in this browser. Check storage availability and try again.")) {
    showResourceFormError("The resource could not be saved. Your inventory is unchanged.");
    return;
  }
  resourceDialog.close();
  render();
  showResourceFeedback(`${resource.name} ${previous ? "updated" : "added"} to the inventory.`, "success");
}

function openResourceDeleteDialog(resourceId) {
  const resource = resources.find((entry) => entry.id === resourceId);
  if (!resource) {
    showResourceFeedback("That resource could not be found. Refresh the inventory and try again.", "error");
    return;
  }
  deletingResourceId = resource.id;
  document.querySelector("#resource-delete-name").textContent = resource.name;
  resourceDeleteDialog.showModal();
}

function deleteResource() {
  const resource = resources.find((entry) => entry.id === deletingResourceId);
  if (!resource) {
    resourceDeleteDialog.close();
    showResourceFeedback("That resource could not be found. Refresh the inventory and try again.", "error");
    return;
  }
  const nextResources = resources.filter((entry) => entry.id !== resource.id);
  if (!persistResources(nextResources, "This resource could not be deleted from your browser.")) return;
  deletingResourceId = null;
  resourceDeleteDialog.close();
  render();
  showResourceFeedback(`${resource.name} was removed from the inventory.`, "success");
}

resourceForm.addEventListener("submit", saveResource);
resourceForm.addEventListener("input", clearResourceFormError);
resourceForm.addEventListener("change", clearResourceFormError);
document.querySelector("#add-resource").addEventListener("click", () => openResourceDialog());
document.querySelector("#cancel-resource").addEventListener("click", () => resourceDialog.close());
document.querySelector("#cancel-resource-delete").addEventListener("click", () => resourceDeleteDialog.close());
document.querySelector("#confirm-resource-delete").addEventListener("click", deleteResource);
resourceBuildingSelect.addEventListener("change", () => populateRoomSelect(resourceBuildingSelect.value));
resourceSearch.addEventListener("input", renderResources);
document.querySelectorAll(".resource-filter").forEach((button) => {
  button.addEventListener("click", () => {
    activeResourceFilter = button.dataset.resourceFilter;
    document.querySelectorAll(".resource-filter").forEach((filterButton) => {
      filterButton.classList.toggle("active", filterButton === button);
      filterButton.setAttribute("aria-pressed", String(filterButton === button));
    });
    renderResources();
  });
});
resourceDialog.addEventListener("close", () => {
  editingResourceId = null;
});
resourceDeleteDialog.addEventListener("close", () => {
  deletingResourceId = null;
});

loadCampusDirectory();
loadResources();
populateBuildingSelect();
populateRoomSelect("");
render();
