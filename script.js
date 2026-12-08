const STORAGE_KEY = "taskflow_tasks_v1";
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");
const emptyState = document.getElementById("emptyState");
const filterButtons = document.querySelector(".filters");
const clearCompletedButton = document.getElementById("clearCompleted");
const editDialog = document.getElementById("editDialog");
const editForm = document.getElementById("editForm");
const editInput = document.getElementById("editInput");
let tasks = loadTasks();
let currentFilter = "all";
let editingTaskId = null;

document.getElementById("today").textContent = new Intl.DateTimeFormat("en", {
  weekday: "short", day: "numeric", month: "short", year: "numeric"
}).format(new Date());

function loadTasks() {
  try {
    const savedTasks = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(savedTasks) ? savedTasks : [];
  } catch { return []; }
}
function saveTasks() { localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks)); }
function createId() { return `${Date.now()}-${Math.random().toString(16).slice(2)}`; }

function renderTasks() {
  const visibleTasks = tasks.filter((task) => {
    if (currentFilter === "active") return !task.completed;
    if (currentFilter === "completed") return task.completed;
    return true;
  });
  taskList.replaceChildren();
  visibleTasks.forEach((task) => {
    const item = document.createElement("li");
    item.className = `task-item${task.completed ? " completed" : ""}`;
    item.dataset.id = task.id;
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-check";
    checkbox.checked = task.completed;
    checkbox.setAttribute("aria-label", `Mark ${task.text} as ${task.completed ? "active" : "completed"}`);
    const text = document.createElement("span");
    text.className = "task-text";
    text.textContent = task.text;
    const actions = document.createElement("div");
    actions.className = "task-actions";
    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "icon-btn";
    editButton.dataset.action = "edit";
    editButton.setAttribute("aria-label", "Edit task");
    editButton.title = "Edit";
    editButton.textContent = "✎";
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "icon-btn delete";
    deleteButton.dataset.action = "delete";
    deleteButton.setAttribute("aria-label", "Delete task");
    deleteButton.title = "Delete";
    deleteButton.textContent = "×";
    actions.append(editButton, deleteButton);
    item.append(checkbox, text, actions);
    taskList.append(item);
  });
  emptyState.classList.toggle("hidden", visibleTasks.length > 0);
  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;
  const active = total - completed;
  const percent = total ? Math.round((completed / total) * 100) : 0;
  document.getElementById("totalCount").textContent = total;
  document.getElementById("activeCount").textContent = active;
  document.getElementById("completedCount").textContent = completed;
  document.getElementById("progressLabel").textContent = `${percent}% done`;
  document.getElementById("remainingText").textContent = `${active} ${active === 1 ? "task" : "tasks"} left`;
  filterButtons.querySelectorAll(".filter-btn").forEach((button) => {
    const selected = button.dataset.filter === currentFilter;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-pressed", String(selected));
  });
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = taskInput.value.trim();
  if (!text) return;
  tasks.unshift({ id: createId(), text, completed: false });
  saveTasks();
  renderTasks();
  taskForm.reset();
  taskInput.focus();
});

// Event delegation handles actions on dynamically created task elements.
taskList.addEventListener("click", (event) => {
  const actionButton = event.target.closest("button[data-action]");
  if (!actionButton) return;
  const item = event.target.closest(".task-item");
  if (!item) return;
  const task = tasks.find((entry) => entry.id === item.dataset.id);
  if (!task) return;
  if (actionButton.dataset.action === "delete") {
    tasks = tasks.filter((entry) => entry.id !== task.id);
    saveTasks();
    renderTasks();
  } else if (actionButton.dataset.action === "edit") {
    editingTaskId = task.id;
    editInput.value = task.text;
    editDialog.showModal();
    editInput.focus();
  }
});

taskList.addEventListener("change", (event) => {
  if (!event.target.matches(".task-check")) return;
  const item = event.target.closest(".task-item");
  const task = tasks.find((entry) => entry.id === item.dataset.id);
  if (!task) return;
  task.completed = event.target.checked;
  saveTasks();
  renderTasks();
});

filterButtons.addEventListener("click", (event) => {
  const button = event.target.closest(".filter-btn");
  if (!button) return;
  currentFilter = button.dataset.filter;
  renderTasks();
});

clearCompletedButton.addEventListener("click", () => {
  tasks = tasks.filter((task) => !task.completed);
  saveTasks();
  renderTasks();
});

editForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const updatedText = editInput.value.trim();
  const task = tasks.find((entry) => entry.id === editingTaskId);
  if (task && updatedText) {
    task.text = updatedText;
    saveTasks();
    renderTasks();
  }
  editingTaskId = null;
  editDialog.close();
});
editDialog.addEventListener("close", () => { editingTaskId = null; });
renderTasks();