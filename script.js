class TodoApp {
    constructor() {
        this.tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        this.currentFilter = 'all';
        this.editingId = null;
        
        this.initElements();
        this.bindEvents();
        this.render();
    }

    initElements() {
        this.taskInput = document.getElementById('taskInput');
        this.addBtn = document.getElementById('addBtn');
        this.taskList = document.getElementById('taskList');
        this.emptyState = document.getElementById('emptyState');
        this.totalSpan = document.getElementById('total');
        this.completedSpan = document.getElementById('completed');
        this.clearCompletedBtn = document.getElementById('clearCompleted');
        this.clearAllBtn = document.getElementById('clearAll');
        this.filterBtns = document.querySelectorAll('.filter-btn');
    }

    bindEvents() {
        // Add task
        this.addBtn.addEventListener('click', () => this.addTask());
        this.taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTask();
        });

        // Filters
        this.filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => this.setFilter(e.target.dataset.filter));
        });

        // Clear buttons
        this.clearCompletedBtn.addEventListener('click', () => this.clearCompleted());
        this.clearAllBtn.addEventListener('click', () => this.clearAll());

        // Input focus
        this.taskInput.addEventListener('focus', () => {
            this.taskInput.parentElement.style.borderColor = '#64b5f6';
        });
        this.taskInput.addEventListener('blur', () => {
            this.taskInput.parentElement.style.borderColor = 'rgba(100, 181, 246, 0.4)';
        });
    }

    addTask() {
        const text = this.taskInput.value.trim();
        if (!text || this.editingId) return;

        const task = {
            id: Date.now(),
            text: text,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.tasks.unshift(task);
        this.taskInput.value = '';
        this.saveTasks();
        this.render();
        
        // Visual feedback
        this.addBtn.style.transform = 'scale(0.95)';
        setTimeout(() => {
            this.addBtn.style.transform = 'translateY(-3px) scale(1.05)';
        }, 150);
    }

    toggleTask(id) {
        this.tasks = this.tasks.map(task => 
            task.id === id 
                ? { ...task, completed: !task.completed }
                : task
        );
        this.saveTasks();
        this.render();
    }

    editTask(id, newText) {
        this.tasks = this.tasks.map(task => 
            task.id === id 
                ? { ...task, text: newText.trim() }
                : task
        );
        this.editingId = null;
        this.taskInput.value = '';
        this.saveTasks();
        this.render();
    }

    deleteTask(id) {
        if (confirm('Hapus tugas ini?')) {
            this.tasks = this.tasks.filter(task => task.id !== id);
            this.saveTasks();
            this.render();
        }
    }

    setFilter(filter) {
        this.currentFilter = filter;
        this.filterBtns.forEach(btn => btn.classList.remove('active'));
        document.querySelector(`[data-filter="${filter}"]`).classList.add('active');
        this.render();
    }

    clearCompleted() {
        if (confirm('Hapus semua tugas yang sudah selesai?')) {
            this.tasks = this.tasks.filter(task => !task.completed);
            this.saveTasks();
            this.render();
        }
    }

    clearAll() {
        if (confirm('Hapus SEMUA tugas? (Tidak bisa dikembalikan)')) {
            this.tasks = [];
            this.saveTasks();
            this.render();
        }
    }

    saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
    }

    render() {
        const filteredTasks = this.tasks.filter(task => {
            switch (this.currentFilter) {
                case 'pending': return !task.completed;
                case 'completed': return task.completed;
                default: return true;
            }
        });

        // Update stats
        this.totalSpan.textContent = this.tasks.length;
        this.completedSpan.textContent = this.tasks.filter(t => t.completed).length;

        // Render tasks
        if (filteredTasks.length === 0) {
            this.taskList.style.display = 'none';
            this.emptyState.style.display = 'block';
        } else {
            this.taskList.style.display = 'block';
            this.emptyState.style.display = 'none';
            this.taskList.innerHTML = filteredTasks.map(task => this.createTaskHTML(task)).join('');
        }
    }

    createTaskHTML(task) {
        return `
            <li class="task-item ${task.completed ? 'completed' : ''}" data-id="${task.id}">
                <div class="task-content">
                    <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} 
                        onchange="todoApp.toggleTask(${task.id})">
                    <span class="task-text ${task.completed ? 'completed' : ''}">${this.escapeHtml(task.text)}</span>
                </div>
                <div class="task-actions">
                    <button class="edit-btn" onclick="todoApp.startEdit(${task.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="delete-btn" onclick="todoApp.deleteTask(${task.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </li>`;
    }

    startEdit(id) {
        const task = this.tasks.find(t => t.id === id);
        if (!task) return;
        
        this.editingId = id;
        this.taskInput.value = task.text;
        this.taskInput.focus();
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize the app
const todoApp = new TodoApp();