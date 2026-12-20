// Daily Tasks - project made with plain JavaScript and the DOM.

const taskForm = document.querySelector("#task-form");
const taskInput = document.querySelector("#task-input");
const priorityInput = document.querySelector("#priority-input");
const dateInput = document.querySelector("#date-input");
const taskList = document.querySelector("#task-list");
const emptyState = document.querySelector("#empty-state");
const taskCounter = document.querySelector("#tasks-left");
const completedCounter = document.querySelector("#completed-count");
const totalCounter = document.querySelector("#total-count");
const taskSummary = document.querySelector("#task-summary");
const clearCompletedButton = document.querySelector("#clear-completed");
const searchInput = document.querySelector("#search-input");
const sortSelect = document.querySelector("#sort-select");
const progressFill = document.querySelector("#progress-fill");
const progressLabel = document.querySelector("#progress-label");
const progressTrack = document.querySelector("#progress-track");
const themeToggle = document.querySelector("#theme-toggle");
const clockElement = document.querySelector("#live-clock");

let tasks = JSON.parse(localStorage.getItem("dailyTasks")) || [];
let currentFilter = "all";
let draggedTaskId = null;

// Save the current task array in the browser.
function saveTasks() {
  localStorage.setItem("dailyTasks", JSON.stringify(tasks));
}

function showToast(message) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  document.querySelector("#toast-region").append(toast);
  setTimeout(() => toast.remove(), 2000);
}

function formatDate(dateString) {
  if (!dateString) return "";
  const date = new Date(`${dateString}T00:00:00`);
  return date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

function isOverdue(task) {
  if (!task.date || task.done) return false;
  const due = new Date(`${task.date}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return due < today;
}

function getVisibleTasks() {
  const query = searchInput.value.trim().toLowerCase();
  let visible = tasks.filter(task => {
    const matchesFilter = currentFilter === "all" ||
      (currentFilter === "active" && !task.done) ||
      (currentFilter === "done" && task.done);
    const matchesSearch = task.text.toLowerCase().includes(query);
    return matchesFilter && matchesSearch;
  });

  // Sort a copy so the original task order is not changed by the sort menu.
  const priorityOrder = { low: 1, medium: 2, high: 3 };
  visible = [...visible];
  if (sortSelect.value === "name") {
    visible.sort((a, b) => a.text.localeCompare(b.text));
  } else if (sortSelect.value === "date") {
    visible.sort((a, b) => (a.date || "9999-12-31").localeCompare(b.date || "9999-12-31"));
  } else if (sortSelect.value === "priority") {
    visible.sort((a, b) => priorityOrder[b.priority] - priorityOrder[a.priority]);
  } else if (sortSelect.value === "created") {
    visible.sort((a, b) => b.createdAt - a.createdAt);
  }
  return visible;
}

function renderTasks() {
  const visibleTasks = getVisibleTasks();
  taskList.innerHTML = "";

  visibleTasks.forEach(task => {
    const item = document.createElement("li");
    item.className = `task-item priority-${task.priority}${task.done ? " done" : ""}${isOverdue(task) ? " overdue" : ""}`;
    item.dataset.id = task.id;
    item.draggable = true;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-check";
    checkbox.checked = task.done;
    checkbox.setAttribute("aria-label", `Mark ${task.text} as completed`);

    const main = document.createElement("div");
    main.className = "task-main";
    const taskText = document.createElement("span");
    taskText.className = "task-text";
    taskText.textContent = task.text;
    taskText.title = "Double-click to edit";
    main.append(taskText);

    const meta = document.createElement("div");
    meta.className = "task-meta";
    const priority = document.createElement("span");
    priority.className = "priority-label";
    priority.textContent = `${task.priority} priority`;
    meta.append(priority);

    if (task.date) {
      const due = document.createElement("span");
      due.textContent = `Due ${formatDate(task.date)}`;
      if (isOverdue(task)) {
        due.className = "overdue-label";
        due.textContent += " · overdue";
      }
      meta.append(due);
    }
    main.append(meta);

    const actions = document.createElement("div");
    actions.className = "task-actions";
    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "task-action edit";
    editButton.textContent = "✎";
    editButton.setAttribute("aria-label", `Edit ${task.text}`);
    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.className = "task-action delete";
    deleteButton.textContent = "×";
    deleteButton.setAttribute("aria-label", `Delete ${task.text}`);
    actions.append(editButton, deleteButton);

    item.append(checkbox, main, actions);
    taskList.append(item);
  });

  emptyState.classList.toggle("hidden", visibleTasks.length > 0);
  updateSummary();
}

function updateSummary() {
  const completed = tasks.filter(task => task.done).length;
  const remaining = tasks.length - completed;
  const percent = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

  taskCounter.textContent = remaining;
  completedCounter.textContent = completed;
  totalCounter.textContent = tasks.length;
  taskSummary.textContent = `${tasks.length} ${tasks.length === 1 ? "task" : "tasks"} in your list`;
  clearCompletedButton.disabled = completed === 0;
  progressFill.style.width = `${percent}%`;
  progressLabel.textContent = `${percent}%`;
  progressTrack.setAttribute("aria-valuenow", percent);
}

taskForm.addEventListener("submit", event => {
  event.preventDefault();
  const text = taskInput.value.trim();

  if (!text) {
    showToast("Please write a task first.");
    taskInput.focus();
    return;
  }

  tasks.push({
    id: Date.now() + Math.floor(Math.random() * 1000),
    text,
    done: false,
    priority: priorityInput.value,
    date: dateInput.value,
    createdAt: Date.now()
  });

  saveTasks();
  renderTasks();
  taskForm.reset();
  priorityInput.value = "medium";
  taskInput.focus();
  showToast("Task added.");
});

// One listener handles checkbox, edit and delete controls for every task.
taskList.addEventListener("click", event => {
  const item = event.target.closest(".task-item");
  if (!item) return;
  const id = Number(item.dataset.id);

  if (event.target.classList.contains("delete")) {
    tasks = tasks.filter(task => task.id !== id);
    saveTasks();
    renderTasks();
    showToast("Task deleted.");
  }

  if (event.target.classList.contains("edit")) {
    startEditing(item, id);
  }
});

taskList.addEventListener("change", event => {
  if (!event.target.classList.contains("task-check")) return;
  const item = event.target.closest(".task-item");
  const task = tasks.find(entry => entry.id === Number(item.dataset.id));
  if (task) {
    task.done = event.target.checked;
    saveTasks();
    renderTasks();
  }
});

function startEditing(item, id) {
  const task = tasks.find(entry => entry.id === id);
  if (!task) return;
  const textElement = item.querySelector(".task-text");
  const editInput = document.createElement("input");
  editInput.className = "edit-input";
  editInput.value = task.text;
  editInput.maxLength = 100;
  editInput.setAttribute("aria-label", "Edit task text");
  textElement.replaceWith(editInput);
  editInput.focus();
  editInput.select();

  let saved = false;
  function finishEdit() {
    if (saved) return;
    saved = true;
    const newText = editInput.value.trim();
    if (newText) task.text = newText;
    saveTasks();
    renderTasks();
  }
  editInput.addEventListener("keydown", event => {
    if (event.key === "Enter") finishEdit();
    if (event.key === "Escape") {
      saved = true;
      renderTasks();
    }
  });
  editInput.addEventListener("blur", finishEdit);
}

document.querySelectorAll(".filter-button").forEach(button => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    document.querySelectorAll(".filter-button").forEach(item => {
      item.classList.toggle("active", item === button);
    });
    renderTasks();
  });
});

searchInput.addEventListener("input", renderTasks);
sortSelect.addEventListener("change", renderTasks);

clearCompletedButton.addEventListener("click", () => {
  if (!tasks.some(task => task.done)) return;
  if (confirm("Remove all completed tasks?")) {
    tasks = tasks.filter(task => !task.done);
    saveTasks();
    renderTasks();
    showToast("Completed tasks cleared.");
  }
});

// Drag and drop lets the user manually reorder tasks.
taskList.addEventListener("dragstart", event => {
  const item = event.target.closest(".task-item");
  if (!item) return;
  draggedTaskId = Number(item.dataset.id);
  item.classList.add("dragging");
  event.dataTransfer.effectAllowed = "move";
});
taskList.addEventListener("dragend", event => {
  const item = event.target.closest(".task-item");
  if (item) item.classList.remove("dragging");
});
taskList.addEventListener("dragover", event => {
  if (event.target.closest(".task-item")) event.preventDefault();
});
taskList.addEventListener("drop", event => {
  event.preventDefault();
  const target = event.target.closest(".task-item");
  if (!target || draggedTaskId === null) return;
  const targetId = Number(target.dataset.id);
  const fromIndex = tasks.findIndex(task => task.id === draggedTaskId);
  const toIndex = tasks.findIndex(task => task.id === targetId);
  if (fromIndex !== -1 && toIndex !== -1 && fromIndex !== toIndex) {
    const [movedTask] = tasks.splice(fromIndex, 1);
    tasks.splice(toIndex, 0, movedTask);
    saveTasks();
    renderTasks();
  }
  draggedTaskId = null;
});

// Theme preference is remembered between visits.
function applyTheme() {
  const darkMode = localStorage.getItem("dailyTheme") === "dark";
  document.body.classList.toggle("dark", darkMode);
  themeToggle.textContent = darkMode ? "☀" : "☾";
  themeToggle.setAttribute("aria-label", darkMode ? "Switch to light theme" : "Switch to dark theme");
}
themeToggle.addEventListener("click", () => {
  const nextTheme = document.body.classList.contains("dark") ? "light" : "dark";
  localStorage.setItem("dailyTheme", nextTheme);
  applyTheme();
});

// Live clock and a greeting based on the current hour.
function updateClock() {
  const now = new Date();
  clockElement.textContent = now.toLocaleTimeString();
  const hour = now.getHours();
  let greeting = "Good evening.";
  if (hour < 12) greeting = "Good morning.";
  else if (hour < 18) greeting = "Good afternoon.";
  document.querySelector("#greeting").textContent = greeting;
  document.querySelector("#today-date").textContent = now.toLocaleDateString(undefined, {
    weekday: "short", day: "numeric", month: "short"
  });
}
updateClock();
setInterval(updateClock, 1000);

// Quotes are loaded from a local JSON file with error handling.
async function loadQuote() {
  try {
    const response = await fetch("quotes.json");
    if (!response.ok) throw new Error("Quote file could not be loaded");
    const quotes = await response.json();
    const quote = quotes[Math.floor(Math.random() * quotes.length)];
    document.querySelector("#quote-text").textContent = quote.text;
    document.querySelector("#quote-author").textContent = `— ${quote.author}`;
  } catch (error) {
    document.querySelector("#quote-text").textContent = "Keep showing up. Small steps still count.";
    document.querySelector("#quote-author").textContent = "— Daily Tasks";
  }
}
document.querySelector("#new-quote").addEventListener("click", loadQuote);

applyTheme();
renderTasks();
loadQuote();
taskList.addEventListener("dblclick", event => {
  if (event.target.classList.contains("task-text")) {
    const item = event.target.closest(".task-item");
    startEditing(item, Number(item.dataset.id));
  }
});
