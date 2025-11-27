// ====== TaskManager ======
class TaskManager {
    constructor(tasks = []) {
        this.tasks = tasks;
    }

    getTasks() {
        return this.tasks;
    }

    setTasks(tasks) {
        this.tasks = tasks;
    }

    addTask(task) {
        this.tasks.push(task);
    }

    deleteTask(id) {
        for (let i = 0; i < this.tasks.length; i++) {
            if (this.tasks[i].id === id) {
                this.tasks.splice(i, 1);
                break;
            }
        }
    }

    deleteCompleted() {
        this.tasks = this.tasks.filter(task => !task.completed);
    }

    completeTask(id) {
        for (let i = 0; i < this.tasks.length; i++) {
            if (this.tasks[i].id === id) {
                this.tasks[i].completed = true;
                break;
            }
        }
    }
}

// ====== Task ======
class Task {
    static currentID = 0;
    constructor(title) {
        this.title = title;
        this.completed = false;

        // Assign ID
        Task.currentID++;
        this.id = Task.currentID;
    }
}

// ====== StorageManager ======
class storageManager {
    static save(taskManager) {
        localStorage.setItem("tasks", JSON.stringify(taskManager.getTasks()));
    }

    static load() {
        const tasks = JSON.parse(localStorage.getItem("tasks")) || [];

        // تحديث ID الأخير
        if (tasks.length > 0) {
            const maxID = Math.max(...tasks.map(t => t.id));
            Task.currentID = maxID;
        }

        return new TaskManager(tasks);
    }

}

// ====== UI ======
class UI {
    constructor(taskManager) {
        this.taskManager = taskManager;

        // DOM elements
        this.btnDisplayAll =document.getElementById("all");
        this.btnDisplayCompleted = document.getElementById("completed");
        this.btnDisplayUncompleted = document.getElementById("uncompleted");
        this.inpAddTask = document.getElementById("inpAddTask");
        this.lblEmptyMsg = document.getElementById("empty-message");
        this.btnAddTask = document.getElementById("submit");
        this.lblTaskCount = document.getElementById("task-count");
        this.lblTasks = document.getElementById("list");
        this.btnDeleteCompleted = document.getElementById("DelCompleted");
        
    }

    render(mode = "all") {
        this.lblTasks.innerHTML = "";

        // Empty message
        this.lblEmptyMsg.classList.toggle("hide", this.taskManager.getTasks().length > 0);

        // Task count
        this.lblTaskCount.innerHTML = `${this.taskManager.getTasks().length} مهمة`;

        // Build task list
        let tasks = [];
        if (mode === "all") {
            tasks = [...this.taskManager.getTasks()].sort((a, b) => b.completed - a.completed);
        } else if (mode === "completed") {
            tasks = this.taskManager.getTasks().filter(task => task.completed);
        } else if (mode === "uncompleted") {
            tasks = this.taskManager.getTasks().filter(task => !task.completed);
        }

        tasks.forEach(task => {
            const li = document.createElement("li");
            li.classList.add("todo-item");
            li.dataset.id = task.id;
            console.log(task);
            if (task.completed) {
                li.innerHTML = `
                    <div class="checkbox checked"></div>
                    <div class="text done">${task.title}</div>
                    <div class="item-actions">
                        <button>🗑️</button>
                    </div>
                `;
            } else {
                li.innerHTML = `
                    <div class="checkbox"></div>
                    <div class="text">${task.title}</div>
                    <div class="item-actions">
                        <button>🗑️</button>
                    </div>
                `;
            }

            this.lblTasks.appendChild(li);
        });
    }

    bind() {
        // Delete completed tasks
        this.btnDeleteCompleted.addEventListener("click", () => {
            this.taskManager.deleteCompleted();
            storageManager.save(this.taskManager);
            this.render();
        });

        // Add new task
        this.btnAddTask.addEventListener("click", () => {
            const value = this.inpAddTask.value.trim();
            if (value !== "") {
                const task = new Task(value);
                this.taskManager.addTask(task);
                storageManager.save(this.taskManager);
                this.inpAddTask.value = ""; // clear input
                this.render();
            }
        });
        // display completed
        this.btnDisplayCompleted.addEventListener("click", ()=>{
            this.render("completed");
        })

        // display uncompleted
        this.btnDisplayUncompleted.addEventListener("click", ()=>{
            this.render("uncompleted");
        })

        // display all
        this.btnDisplayAll.addEventListener("click", ()=>{
            this.render("all");
        })

        // event delegation
        this.lblTasks.addEventListener("click", e => {
            // if clicked is delete button
            if (e.target.matches(".item-actions button")) {
                const li = e.target.closest("li"); 
                const id = parseInt(li.dataset.id); 
                this.taskManager.deleteTask(id);
                console.log(li);
                console.log(id);
                storageManager.save(this.taskManager); 
                this.render();
            }

        // if clicked is checkbox
        if (e.target.matches(".checkbox")) {
            const li = e.target.closest("li");
            const id = parseInt(li.dataset.id);
            this.taskManager.completeTask(id); 
            storageManager.save(this.taskManager);
            this.render();
            }
        });
    }
}

// ====== Initialize ======
const taskManager = storageManager.load();
const ui = new UI(taskManager);
ui.render();
ui.bind();
