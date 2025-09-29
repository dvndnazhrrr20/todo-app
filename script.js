document.addEventListener('DOMContentLoaded', () => {
    // --- Element Selectors ---
    const taskListContainer = document.getElementById('task-list-container');
    const addTaskBtn = document.getElementById('add-task-btn');
    const modal = document.getElementById('task-modal');
    const closeBtn = document.querySelector('.close-btn');
    const taskForm = document.getElementById('task-form');
    const searchBox = document.getElementById('search-box');
    const filterStatus = document.getElementById('filter-status');
    const filterPriority = document.getElementById('filter-priority');
    const themeToggleBtn = document.getElementById('theme-toggle-btn');
    const modalTitle = document.getElementById('modal-title');
    const formSubmitBtn = document.getElementById('form-submit-btn');
    const deleteCompletedBtn = document.getElementById('delete-completed-btn');

    // --- State Management ---
    let tasks = JSON.parse(localStorage.getItem('tasks')) || [];

    // --- Functions ---

    const saveTasks = () => {
        localStorage.setItem('tasks', JSON.stringify(tasks));
    };

    const renderTasks = () => {
        taskListContainer.innerHTML = '';

        const searchTerm = searchBox.value.toLowerCase();
        const statusFilter = filterStatus.value;
        const priorityFilter = filterPriority.value;

        const filteredTasks = tasks.filter(task => {
            const matchesSearch = task.name.toLowerCase().includes(searchTerm) || (task.description && task.description.toLowerCase().includes(searchTerm));
            const matchesStatus = statusFilter === 'all' || (statusFilter === 'completed' && task.isCompleted) || (statusFilter === 'incomplete' && !task.isCompleted);
            const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
            return matchesSearch && matchesStatus && matchesPriority;
        });
        
        if (filteredTasks.length === 0) {
            taskListContainer.innerHTML = '<p style="text-align: center; color: var(--text-muted-light);">Tidak ada tugas ditemukan.</p>';
            return;
        }

        // Urutkan: tugas penting selalu di atas, lalu berdasarkan tanggal dibuat
        filteredTasks.sort((a, b) => b.isImportant - a.isImportant || b.id - a.id);

        filteredTasks.forEach(task => {
            const taskCard = document.createElement('div');
            taskCard.className = `task-card ${task.isCompleted ? 'completed' : ''} priority-${task.priority} ${task.isImportant ? 'important' : ''}`;
            taskCard.dataset.id = task.id;

            taskCard.innerHTML = `
                <div class="task-header">
                    <h3>
                        <input type="checkbox" class="task-complete-cb" ${task.isCompleted ? 'checked' : ''}>
                        <span>${task.name}</span>
                    </h3>
                    <div class="task-actions">
                        <button class="icon-btn important-btn ${task.isImportant ? 'active' : ''}">
                            <i class="fas fa-star"></i>
                        </button>
                        <button class="icon-btn edit-btn"><i class="fas fa-edit"></i></button>
                        <button class="icon-btn delete-btn"><i class="fas fa-trash"></i></button>
                    </div>
                </div>
                ${task.description ? `<div class="task-body"><p>${task.description}</p></div>` : ''}
                <div class="task-footer">
                    <span class="task-category">${task.category || 'Tanpa Kategori'}</span>
                    <span class="task-due-date">${task.dueDate ? `Deadline: ${task.dueDate}` : ''}</span>
                </div>
            `;
            taskListContainer.appendChild(taskCard);
        });
    };

    const openModal = (task = null) => {
        taskForm.reset();
        if (task) {
            modalTitle.innerText = 'Edit Tugas';
            formSubmitBtn.innerText = 'Update';
            document.getElementById('task-id').value = task.id;
            document.getElementById('task-name').value = task.name;
            document.getElementById('task-desc').value = task.description;
            document.getElementById('task-category').value = task.category;
            document.getElementById('task-due-date').value = task.dueDate;
            document.getElementById('task-priority').value = task.priority;
        } else {
            modalTitle.innerText = 'Tambah Tugas Baru';
            formSubmitBtn.innerText = 'Simpan Tugas';
            document.getElementById('task-id').value = '';
        }
        modal.style.display = 'block';
    };

    const closeModal = () => {
        modal.style.display = 'none';
    };

    // --- Event Listeners ---

    addTaskBtn.addEventListener('click', () => openModal());
    closeBtn.addEventListener('click', closeModal);
    window.addEventListener('click', (e) => {
        if (e.target == modal) closeModal();
    });

    taskForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const id = document.getElementById('task-id').value;
        const taskData = {
            name: document.getElementById('task-name').value,
            description: document.getElementById('task-desc').value,
            category: document.getElementById('task-category').value,
            dueDate: document.getElementById('task-due-date').value,
            priority: document.getElementById('task-priority').value,
        };

        if (id) { // Editing
            const taskIndex = tasks.findIndex(t => t.id == id);
            tasks[taskIndex] = { ...tasks[taskIndex], ...taskData };
        } else { // Adding
            const newTask = {
                id: Date.now(),
                isCompleted: false,
                isImportant: false,
                subtasks: [],
                ...taskData
            };
            tasks.push(newTask);
        }

        saveTasks();
        renderTasks();
        closeModal();
    });
    
    taskListContainer.addEventListener('click', (e) => {
        const card = e.target.closest('.task-card');
        if (!card) return;

        const id = card.dataset.id;
        const task = tasks.find(t => t.id == id);

        if (e.target.closest('.delete-btn')) {
            tasks = tasks.filter(t => t.id != id);
        } else if (e.target.closest('.edit-btn')) {
            openModal(task);
        } else if (e.target.closest('.important-btn')) {
            task.isImportant = !task.isImportant;
        } else if (e.target.classList.contains('task-complete-cb')) {
            task.isCompleted = !task.isCompleted;
        }
        
        saveTasks();
        renderTasks();
    });
    
    deleteCompletedBtn.addEventListener('click', () => {
        if (confirm('Apakah Anda yakin ingin menghapus semua tugas yang sudah selesai?')) {
            tasks = tasks.filter(task => !task.isCompleted);
            saveTasks();
            renderTasks();
        }
    });

    // --- Filters & Search ---
    searchBox.addEventListener('input', renderTasks);
    filterStatus.addEventListener('change', renderTasks);
    filterPriority.addEventListener('change', renderTasks);
    
    // --- Theme Toggle ---
    themeToggleBtn.addEventListener('click', () => {
        document.body.classList.toggle('dark-mode');
        const isDarkMode = document.body.classList.contains('dark-mode');
        themeToggleBtn.innerHTML = isDarkMode ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
        localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
    });
    
    // --- Initial Load ---
    if (localStorage.getItem('theme') === 'dark') {
        document.body.classList.add('dark-mode');
        themeToggleBtn.innerHTML = '<i class="fas fa-sun"></i>';
    }
    
    renderTasks();
});