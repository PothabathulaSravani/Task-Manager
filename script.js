/* =================================
   LOGIN
================================= */

const loginForm = document.getElementById("loginForm");

if (loginForm) {

  const password = document.getElementById("password");
  const togglePassword = document.getElementById("togglePassword");
  const loginMessage = document.getElementById("loginMessage");

  togglePassword.addEventListener("click", function () {

    if (password.type === "password") {
      password.type = "text";
      togglePassword.textContent = "Hide";
    } else {
      password.type = "password";
      togglePassword.textContent = "Show";
    }

  });

  loginForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const passwordValue = password.value;

    if (!email || !passwordValue) {
      loginMessage.textContent = "Please fill in all fields.";
      return;
    }

    if (passwordValue.length < 6) {
      loginMessage.textContent =
        "Password must contain at least 6 characters.";
      return;
    }

    localStorage.setItem("loggedIn", "true");
    localStorage.setItem("userEmail", email);

    loginMessage.textContent = "Login successful!";

    setTimeout(function () {
      window.location.href = "taskmanager.html";
    }, 500);

  });
}


/* =================================
   TASK MANAGER
================================= */

const taskList = document.getElementById("taskList");

if (taskList) {

  let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

  let currentFilter = "all";

  const taskModal = document.getElementById("taskModal");
  const taskForm = document.getElementById("taskForm");

  const openTaskBtn = document.getElementById("openTaskBtn");
  const closeModal = document.getElementById("closeModal");
  const cancelTask = document.getElementById("cancelTask");

  const searchInput = document.getElementById("searchInput");

  const userEmail = document.getElementById("userEmail");
  const logoutBtn = document.getElementById("logoutBtn");

  /* -----------------------------
     CHECK LOGIN
  ----------------------------- */

  const loggedIn = localStorage.getItem("loggedIn");

  if (loggedIn !== "true") {
    window.location.href = "login.html";
  }

  const savedEmail = localStorage.getItem("userEmail");

  if (userEmail && savedEmail) {
    userEmail.textContent = savedEmail;
  }


  /* -----------------------------
     OPEN MODAL
  ----------------------------- */

  openTaskBtn.addEventListener("click", function () {

    taskModal.classList.add("show");

    document.getElementById("taskTitle").focus();

  });


  /* -----------------------------
     CLOSE MODAL
  ----------------------------- */

  function closeTaskModal() {

    taskModal.classList.remove("show");
    taskForm.reset();

  }

  closeModal.addEventListener("click", closeTaskModal);

  cancelTask.addEventListener("click", closeTaskModal);


  /* -----------------------------
     CLICK OUTSIDE MODAL
  ----------------------------- */

  taskModal.addEventListener("click", function (event) {

    if (event.target === taskModal) {
      closeTaskModal();
    }

  });


  /* -----------------------------
     ADD TASK
  ----------------------------- */

  taskForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const title = document.getElementById("taskTitle").value.trim();
    const description =
      document.getElementById("taskDescription").value.trim();

    const priority =
      document.getElementById("taskPriority").value;

    const dueDate =
      document.getElementById("taskDate").value;

    if (!title) {
      return;
    }

    const newTask = {

      id: Date.now(),

      title: title,

      description: description,

      priority: priority,

      dueDate: dueDate,

      completed: false

    };

    tasks.unshift(newTask);

    saveTasks();

    renderTasks();

    closeTaskModal();

  });


  /* -----------------------------
     SAVE TASKS
  ----------------------------- */

  function saveTasks() {

    localStorage.setItem("tasks", JSON.stringify(tasks));

  }


  /* -----------------------------
     RENDER TASKS
  ----------------------------- */

  function renderTasks() {

    const searchText =
      searchInput.value.toLowerCase().trim();

    let filteredTasks = tasks.filter(function (task) {

      const matchesSearch =
        task.title.toLowerCase().includes(searchText) ||
        task.description.toLowerCase().includes(searchText);

      let matchesFilter = true;

      if (currentFilter === "pending") {
        matchesFilter = !task.completed;
      }

      if (currentFilter === "completed") {
        matchesFilter = task.completed;
      }

      return matchesSearch && matchesFilter;

    });


    taskList.innerHTML = "";


    const emptyState =
      document.getElementById("emptyState");


    if (filteredTasks.length === 0) {

      emptyState.style.display = "block";

    } else {

      emptyState.style.display = "none";

    }


    filteredTasks.forEach(function (task) {

      const taskCard =
        document.createElement("div");

      taskCard.className =
        "task-card" + (task.completed ? " completed" : "");


      taskCard.innerHTML = `

        <div class="task-main">

          <input
            type="checkbox"
            class="task-check"
            ${task.completed ? "checked" : ""}
            data-id="${task.id}"
          >

          <div class="task-info">

            <h3>${escapeHTML(task.title)}</h3>

            ${
              task.description
                ? `<p>${escapeHTML(task.description)}</p>`
                : ""
            }

            <div class="task-meta">

              <span class="priority ${task.priority}">
                ${capitalize(task.priority)} Priority
              </span>

              ${
                task.dueDate
                  ? `<span class="due-date">
                      📅 ${formatDate(task.dueDate)}
                     </span>`
                  : ""
              }

            </div>

          </div>

        </div>

        <button
          class="delete-btn"
          data-id="${task.id}"
          title="Delete task"
        >
          🗑
        </button>

      `;


      taskList.appendChild(taskCard);

    });


    updateStatistics();

  }


  /* -----------------------------
     COMPLETE TASK
  ----------------------------- */

  taskList.addEventListener("change", function (event) {

    if (!event.target.classList.contains("task-check")) {
      return;
    }

    const id = Number(event.target.dataset.id);

    const task = tasks.find(function (task) {
      return task.id === id;
    });

    if (task) {

      task.completed = event.target.checked;

      saveTasks();

      renderTasks();

    }

  });


  /* -----------------------------
     DELETE TASK
  ----------------------------- */

  taskList.addEventListener("click", function (event) {

    if (!event.target.classList.contains("delete-btn")) {
      return;
    }

    const id = Number(event.target.dataset.id);

    tasks = tasks.filter(function (task) {
      return task.id !== id;
    });

    saveTasks();

    renderTasks();

  });


  /* -----------------------------
     FILTERS
  ----------------------------- */

  const filterButtons =
    document.querySelectorAll(".filter-btn");

  filterButtons.forEach(function (button) {

    button.addEventListener("click", function () {

      filterButtons.forEach(function (btn) {
        btn.classList.remove("active");
      });

      button.classList.add("active");

      currentFilter = button.dataset.filter;

      renderTasks();

    });

  });


  /* -----------------------------
     SEARCH
  ----------------------------- */

  searchInput.addEventListener("input", function () {

    renderTasks();

  });


  /* -----------------------------
     STATISTICS
  ----------------------------- */

  function updateStatistics() {

    const total = tasks.length;

    const completed =
      tasks.filter(function (task) {
        return task.completed;
      }).length;

    const pending = total - completed;


    document.getElementById("totalTasks").textContent = total;

    document.getElementById("pendingTasks").textContent = pending;

    document.getElementById("completedTasks").textContent = completed;

  }


  /* -----------------------------
     LOGOUT
  ----------------------------- */

  logoutBtn.addEventListener("click", function () {

    localStorage.removeItem("loggedIn");
    localStorage.removeItem("userEmail");

    window.location.href = "login.html";

  });


  /* -----------------------------
     HELPER FUNCTIONS
  ----------------------------- */

  function capitalize(text) {

    return text.charAt(0).toUpperCase() + text.slice(1);

  }


  function formatDate(dateString) {

    const date = new Date(dateString + "T00:00:00");

    return date.toLocaleDateString();

  }


  function escapeHTML(text) {

    const div = document.createElement("div");

    div.textContent = text;

    return div.innerHTML;

  }


  /* -----------------------------
     INITIAL LOAD
  ----------------------------- */

  renderTasks();

}