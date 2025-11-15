let tasks = [];
let currentPriority = "low";

// Initialize app
document.addEventListener("DOMContentLoaded", function () {
  loadTasks();
  updateDateDisplay();
  setupEventListeners();
  renderTasks();
});

function updateDateDisplay() {
  const now = new Date();
  const options = {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  };
  document.getElementById("dateDisplay").textContent = now.toLocaleDateString(
    "en-US",
    options
  );
}

function setupEventListeners() {
  // Priority selector
  document.querySelectorAll(".priority-btn").forEach((btn) => {
    btn.addEventListener("click", function () {
      document
        .querySelectorAll(".priority-btn")
        .forEach((b) => b.classList.remove("active"));
      this.classList.add("active");
      currentPriority = this.dataset.priority;
    });
  });

  // Enter key to add task
  document
    .getElementById("taskInput")
    .addEventListener("keypress", function (e) {
      if (e.key === "Enter") {
        addTask();
      }
    });
}

function addTask() {
  const input = document.getElementById("taskInput");
  const taskText = input.value.trim();

  if (taskText === "") {
    input.style.borderColor = "#ef4444";
    setTimeout(() => {
      input.style.borderColor = "#e0e7ff";
    }, 1000);
    return;
  }

  const task = {
    id: Date.now(),
    text: taskText,
    completed: false,
    priority: currentPriority,
    createdAt: new Date().toISOString(),
  };

  tasks.unshift(task);
  saveTasks();
  input.value = "";
  renderTasks();
  updateStats();

  // Reset priority to low after adding
  document
    .querySelectorAll(".priority-btn")
    .forEach((b) => b.classList.remove("active"));
  document.querySelector(".priority-btn.low").classList.add("active");
  currentPriority = "low";
}

function toggleTask(id) {
  tasks = tasks.map((task) =>
    task.id === id ? { ...task, completed: !task.completed } : task
  );
  saveTasks();
  renderTasks();
  updateStats();
}

function deleteTask(id) {
  if (confirm("Are you sure you want to delete this task?")) {
    tasks = tasks.filter((task) => task.id !== id);
    saveTasks();
    renderTasks();
    updateStats();
  }
}

function clearCompleted() {
  const completedCount = tasks.filter((task) => task.completed).length;
  if (completedCount === 0) {
    alert("No completed tasks to clear!");
    return;
  }

  if (
    confirm(
      `Delete ${completedCount} completed task${completedCount > 1 ? "s" : ""}?`
    )
  ) {
    tasks = tasks.filter((task) => !task.completed);
    saveTasks();
    renderTasks();
    updateStats();
  }
}

function renderTasks() {
  const tasksList = document.getElementById("tasksList");

  if (tasks.length === 0) {
    tasksList.innerHTML = `
                    <div class="empty-state">
                        <div class="empty-state-icon">🎯</div>
                        <div class="empty-state-text">No tasks yet!</div>
                        <div class="empty-state-subtext">Add your first task to get started</div>
                    </div>
                `;
    return;
  }

  // Sort tasks: incomplete first, then by priority, then by creation time
  const sortedTasks = [...tasks].sort((a, b) => {
    if (a.completed !== b.completed) {
      return a.completed - b.completed;
    }

    const priorityOrder = { high: 3, medium: 2, low: 1 };
    if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    }

    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  tasksList.innerHTML = sortedTasks
    .map(
      (task) => `
                <li class="task-item ${task.completed ? "completed" : ""} ${
        task.priority
      }">
                    <div class="task-content">
                        <div class="task-checkbox ${
                          task.completed ? "checked" : ""
                        }" 
                             onclick="toggleTask(${task.id})"></div>
                        <div class="task-text ${
                          task.completed ? "completed" : ""
                        }">${task.text}</div>
                        <div class="task-actions">
                            <button class="action-btn delete-btn" onclick="deleteTask(${
                              task.id
                            })" 
                                    title="Delete task">🗑️</button>
                        </div>
                    </div>
                    <div class="task-meta">
                        <span class="priority-badge ${task.priority}">${
        task.priority
      }</span>
                        <span>Added ${formatDate(task.createdAt)}</span>
                    </div>
                </li>
            `
    )
    .join("");
}

function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;
  const pending = total - completed;

  document.getElementById("totalTasks").textContent = total;
  document.getElementById("completedTasks").textContent = completed;
  document.getElementById("pendingTasks").textContent = pending;
}

function formatDate(dateString) {
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = now - date;
  const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
  const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

  if (diffHours < 1) return "just now";
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return "yesterday";
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString();
}

function saveTasks() {}

function loadTasks() {
  tasks = [];
  updateStats();
}
