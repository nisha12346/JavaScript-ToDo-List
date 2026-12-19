
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const addBtn = document.getElementById("addBtn");
const taskList = document.getElementById("taskList");
const filterButtons = document.querySelectorAll(".filter-btn");
const totalTasks = document.getElementById("totalTasks");
const completedTasks = document.getElementById("completedTasks");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];
let currentFilter = "all";
let editId = null;

function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

function addTask(event) {
    event.preventDefault();

    const text = taskInput.value.trim();

    if (text === "") {
        alert("Please enter a task!");
        return;
    }

    if (editId !== null) {
        tasks = tasks.map(task =>
            task.id === editId ? { ...task, text } : task
        );

        editId = null;
        addBtn.textContent = "＋ Add Task";
    } else {
        tasks.push({
            id: Date.now(),
            text: text,
            completed: false
        });
    }

    taskInput.value = "";
    saveTasks();
    renderTasks();
}

function renderTasks() {
    taskList.innerHTML = "";

    let filteredTasks = tasks;

    if (currentFilter === "active") {
        filteredTasks = tasks.filter(task => !task.completed);
    }

    if (currentFilter === "completed") {
        filteredTasks = tasks.filter(task => task.completed);
    }

    if (filteredTasks.length === 0) {
        const message = document.createElement("li");
        message.className = "empty-message";
        message.textContent = "No tasks to display!";
        taskList.appendChild(message);
    }

    filteredTasks.forEach(task => {
        const li = document.createElement("li");
        li.className = "task-item";
        li.dataset.id = task.id;

        if (task.completed) {
            li.classList.add("completed");
        }

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = task.completed;
        checkbox.dataset.action = "toggle";

        const span = document.createElement("span");
        span.className = "task-text";
        span.textContent = task.text;

        const actions = document.createElement("div");
        actions.className = "actions";

        const editButton = document.createElement("button");
        editButton.textContent = "✎ Edit";
        editButton.className = "edit-btn";
        editButton.dataset.action = "edit";

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "▣ Delete";
        deleteButton.className = "delete-btn";
        deleteButton.dataset.action = "delete";

        actions.append(editButton, deleteButton);
        li.append(checkbox, span, actions);
        taskList.appendChild(li);
    });

    totalTasks.textContent = "Total Tasks: " + tasks.length;

    completedTasks.textContent = "Completed: " +
        tasks.filter(task => task.completed).length;
}

function editTask(id) {
    const task = tasks.find(task => task.id === id);

    if (task) {
        taskInput.value = task.text;
        editId = id;
        addBtn.textContent = "Update Task";
        taskInput.focus();
    }
}

function deleteTask(id) {
    tasks = tasks.filter(task => task.id !== id);

    if (editId === id) {
        editId = null;
        taskInput.value = "";
        addBtn.textContent = "＋ Add Task";
    }

    saveTasks();
    renderTasks();
}

function toggleTask(id) {
    tasks = tasks.map(task =>
        task.id === id
            ? { ...task, completed: !task.completed }
            : task
    );

    saveTasks();
    renderTasks();
}

taskForm.addEventListener("submit", addTask);

taskList.addEventListener("click", function(event) {
    const action = event.target.dataset.action;
    const item = event.target.closest(".task-item");

    if (!action || !item) return;

    const id = Number(item.dataset.id);

    if (action === "edit") editTask(id);
    if (action === "delete") deleteTask(id);
});

taskList.addEventListener("change", function(event) {
    if (event.target.dataset.action === "toggle") {
        const item = event.target.closest(".task-item");

        if (item) toggleTask(Number(item.dataset.id));
    }
});

filterButtons.forEach(button => {
    button.addEventListener("click", function() {
        currentFilter = button.dataset.filter;

        filterButtons.forEach(btn =>
            btn.classList.remove("active")
        );

        button.classList.add("active");
        renderTasks();
    });
});

renderTasks();
