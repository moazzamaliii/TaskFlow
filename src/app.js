/* ============================================
   TASK MANAGER APP - app.js
   ============================================
   This file contains ALL the JavaScript logic
   for our Task Manager application.
   
   WHAT YOU'LL LEARN IN THIS FILE:
   ─────────────────────────────────
   ✅ localStorage  → Save data in the browser
   ✅ Array methods  → .filter(), .find(), .map(), .forEach()
   ✅ DOM manipulation → Create & modify HTML with JavaScript
   ✅ Event listeners → Respond to user clicks, typing, etc.
   ✅ Drag & Drop API → HTML5 native drag and drop
   ✅ Template literals → Build HTML strings with backticks ``
   ✅ Arrow functions → Short function syntax () => {}
   ✅ Destructuring  → Pull values from objects easily
   
   CODE STRUCTURE:
   ─────────────────
   Section 1: App State (our data)
   Section 2: DOM References (HTML elements)  ← inside initApp()
   Section 3: localStorage (saving/loading)
   Section 4: Task CRUD (Create, Read, Update, Delete)
   Section 5: Filtering & Searching
   Section 6: Rendering (building the UI)
   Section 7: Drag & Drop
   Section 8: Theme Toggle
   Section 9: Event Listeners (connecting everything) ← inside initApp()
   Section 10: Initialization (starting the app)
   ============================================ */


// ============================================
// SECTION 1: APP STATE (Our Data)
// ============================================
// "State" = the current data our app is working with.
// Think of it like the app's memory.

// This array holds ALL our tasks.
// Each task is an object with properties like text, priority, etc.
let tasks = [];

// This object tracks what filters the user has applied.
// When the user searches or selects a filter, we update these values.
let filters = {
  search: '',        // What the user typed in the search bar
  status: 'all',     // 'all', 'active', or 'completed'
  priority: 'all',   // 'all', 'low', 'medium', or 'high'
  category: 'all'    // 'all', 'work', 'personal', 'health', or 'education'
};

// Variable to track which task is being dragged
let draggedTaskId = null;


// ============================================
// SECTION 2: DOM REFERENCES (HTML Elements)
// ============================================
// We declare these variables here (with "let") but fill them
// INSIDE initApp() — because the HTML elements don't exist yet
// when this script first loads.
//
// WHY "let" instead of "const"?
// Because we assign them later in initApp(). "const" can't be
// reassigned after it's first set.

let taskForm, taskInput, prioritySelect, categorySelect, dueDateInput;
let taskList, emptyState;
let searchInput, filterStatus, filterPriority, filterCategory;
let totalCount, activeCount, completedCount;
let themeToggle, clearCompletedBtn;


// ============================================
// SECTION 3: LOCAL STORAGE (Saving Data)
// ============================================
// localStorage lets us save data in the browser.
// Even if the user closes the tab and comes back,
// their tasks will still be there!
//
// KEY CONCEPTS:
// - localStorage only stores STRINGS
// - JSON.stringify() converts objects → strings
// - JSON.parse() converts strings → objects

/**
 * Save all tasks to localStorage.
 * We convert the tasks array to a JSON string before saving.
 */
function saveTasks() {
  // JSON.stringify turns our array of objects into a string
  // Example: [{id: 1, text: "hello"}] → '[{"id":1,"text":"hello"}]'
  localStorage.setItem('taskflow-tasks', JSON.stringify(tasks));
}

/**
 * Load tasks from localStorage.
 * If there are saved tasks, parse them back into an array.
 * If not, start with an empty array.
 */
function loadTasks() {
  // getItem returns null if nothing was saved before
  const saved = localStorage.getItem('taskflow-tasks');

  if (saved) {
    // JSON.parse turns the string back into an array of objects
    tasks = JSON.parse(saved);
  }
}

/**
 * Save the user's theme preference (dark or light).
 */
function saveTheme(theme) {
  localStorage.setItem('taskflow-theme', theme);
}

/**
 * Load the user's theme preference.
 * Default to 'dark' if no preference was saved.
 */
function loadTheme() {
  return localStorage.getItem('taskflow-theme') || 'dark';
}


// ============================================
// SECTION 4: TASK CRUD OPERATIONS
// ============================================
// CRUD = Create, Read, Update, Delete
// These are the 4 basic operations for any data app.

/**
 * CREATE - Add a new task to the list.
 *
 * @param {string} text     - The task description
 * @param {string} priority - 'low', 'medium', or 'high'
 * @param {string} category - 'work', 'personal', 'health', or 'education'
 * @param {string} dueDate  - Date string like '2026-07-30' (or empty)
 */
function addTask(text, priority, category, dueDate) {
  // Create a task object with all the information
  const task = {
    id: Date.now(),         // Unique ID using current timestamp (milliseconds)
    text: text,             // What the task says
    completed: false,       // New tasks start as not completed
    priority: priority,     // How important it is
    category: category,     // What type of task it is
    dueDate: dueDate,       // When it's due (can be empty string)
    createdAt: new Date().toISOString(),  // When it was created
    order: tasks.length     // Position in the list (for drag & drop)
  };

  // Add the new task to our array
  tasks.push(task);

  // Save to localStorage so it persists
  saveTasks();

  // Re-render the task list to show the new task
  renderTasks();
}

/**
 * DELETE - Remove a task from the list.
 *
 * @param {number} id - The unique ID of the task to delete
 */
function deleteTask(id) {
  // Array.filter() creates a NEW array with only the items
  // that pass the test. Here we keep all tasks EXCEPT
  // the one with the matching id.
  tasks = tasks.filter(function(task) {
    return task.id !== id;
  });

  saveTasks();
  renderTasks();
}

/**
 * UPDATE (Toggle) - Switch a task between completed and not completed.
 *
 * @param {number} id - The unique ID of the task to toggle
 */
function toggleTask(id) {
  // Array.find() returns the FIRST item that matches the condition
  const task = tasks.find(function(task) {
    return task.id === id;
  });

  if (task) {
    // The ! operator flips true → false, or false → true
    task.completed = !task.completed;
    saveTasks();
    renderTasks();
  }
}

/**
 * UPDATE (Edit) - Change the text of a task.
 *
 * @param {number} id      - The unique ID of the task to edit
 * @param {string} newText - The new text for the task
 */
function editTask(id, newText) {
  const task = tasks.find(function(task) {
    return task.id === id;
  });

  if (task && newText.trim() !== '') {
    task.text = newText.trim(); // .trim() removes extra spaces
    saveTasks();
    renderTasks();
  }
}

/**
 * DELETE MANY - Remove all completed tasks at once.
 */
function clearCompleted() {
  // Keep only tasks that are NOT completed
  tasks = tasks.filter(function(task) {
    return !task.completed;
  });

  saveTasks();
  renderTasks();
}


// ============================================
// SECTION 5: FILTERING & SEARCHING
// ============================================
// When the user searches or applies filters,
// we don't delete any tasks — we just HIDE the ones
// that don't match. This function returns only the
// tasks that pass all active filters.

/**
 * Get tasks that match all current filters.
 * Uses Array.filter() to chain multiple conditions.
 *
 * @returns {Array} - Array of tasks that match all filters
 */
function getFilteredTasks() {
  return tasks.filter(function(task) {

    // ---- SEARCH FILTER ----
    // If the user typed something in the search bar,
    // check if the task text contains that search term.
    // We use .toLowerCase() so the search is case-insensitive
    // ("Buy" matches "buy", "BUY", etc.)
    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      const taskText = task.text.toLowerCase();

      // If the task text doesn't include the search term, skip it
      if (!taskText.includes(searchTerm)) {
        return false;
      }
    }

    // ---- STATUS FILTER ----
    // 'all' = show everything
    // 'active' = show only tasks that are NOT completed
    // 'completed' = show only tasks that ARE completed
    if (filters.status === 'active' && task.completed) {
      return false; // Skip completed tasks when filter is 'active'
    }
    if (filters.status === 'completed' && !task.completed) {
      return false; // Skip active tasks when filter is 'completed'
    }

    // ---- PRIORITY FILTER ----
    if (filters.priority !== 'all' && task.priority !== filters.priority) {
      return false; // Skip tasks that don't match the priority filter
    }

    // ---- CATEGORY FILTER ----
    if (filters.category !== 'all' && task.category !== filters.category) {
      return false; // Skip tasks that don't match the category filter
    }

    // If the task passed ALL filters, include it ✅
    return true;
  });
}


// ============================================
// SECTION 6: RENDERING (Building the UI)
// ============================================
// "Rendering" means converting our DATA (the tasks array)
// into HTML that appears on the screen.
//
// Every time something changes (add, delete, edit, filter),
// we call renderTasks() to rebuild the entire task list.

/**
 * Render all tasks to the screen.
 * This is the MAIN function that updates the UI.
 */
function renderTasks() {
  // Step 1: Get only the tasks that match current filters
  const filteredTasks = getFilteredTasks();

  // Step 2: Clear the current task list
  // innerHTML = '' removes all child elements
  taskList.innerHTML = '';

  // Step 3: Show or hide the "empty state" message
  if (filteredTasks.length === 0) {
    emptyState.classList.remove('hidden');  // Show empty message
  } else {
    emptyState.classList.add('hidden');     // Hide empty message
  }

  // Step 4: Create an HTML element for each task and add it to the list
  filteredTasks.forEach(function(task) {
    const taskElement = createTaskElement(task);
    taskList.appendChild(taskElement);
  });

  // Step 5: Update the stats bar (total, active, completed counts)
  updateStats();
}


/**
 * Create a single task card element.
 * This function builds the HTML for one task.
 *
 * @param {Object} task - The task object to display
 * @returns {HTMLElement} - The task card DOM element
 */
function createTaskElement(task) {
  // --- Create the main container div ---
  const taskEl = document.createElement('div');

  // Add CSS classes for styling
  // - 'glass rounded-xl p-4' = glassmorphism card style
  // - 'task-enter' = slide-in animation
  // - 'task-completed' = adds strikethrough if completed
  taskEl.className = 'glass rounded-xl p-4 transition-all duration-300 hover:scale-[1.01] task-enter ' + (task.completed ? 'task-completed' : '');

  // Store the task's ID on the element (for drag & drop)
  taskEl.dataset.taskId = task.id;

  // Make this element draggable
  taskEl.draggable = true;

  // --- Build the inner HTML ---
  // We build the HTML string step by step for clarity

  // Determine the priority badge class
  var priorityClass = 'priority-' + task.priority;

  // Determine the category emoji
  var categoryEmojis = {
    work: '💼',
    personal: '👤',
    health: '💪',
    education: '📚'
  };
  var categoryEmoji = categoryEmojis[task.category] || '📌';

  // Format the due date (if it exists)
  var dueDateHTML = '';
  if (task.dueDate) {
    // Check if the task is overdue
    var today = new Date();
    today.setHours(0, 0, 0, 0); // Reset time to start of day
    var dueDate = new Date(task.dueDate + 'T00:00:00');
    var isOverdue = dueDate < today && !task.completed;

    // Format the date to be human-readable
    var formattedDate = dueDate.toLocaleDateString('en-US', {
      month: 'short',   // "Jul"
      day: 'numeric'    // "25"
    });

    var overdueClass = isOverdue ? 'text-red-400' : 'text-gray-400 dark:text-gray-500';
    var overdueIcon = isOverdue ? ' ⚠️' : '';

    dueDateHTML = '<span class="flex items-center gap-1 text-xs ' + overdueClass + '">' +
      '<svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">' +
        '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" ' +
              'd="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>' +
      '</svg>' +
      formattedDate + overdueIcon +
    '</span>';
  }

  // Capitalize the first letter of priority
  var priorityLabel = task.priority.charAt(0).toUpperCase() + task.priority.slice(1);

  // Build the complete HTML for this task card
  // Using string concatenation (+) instead of template literals for max compatibility
  taskEl.innerHTML =
    // TOP ROW: Checkbox + Task Text + Action Buttons
    '<div class="flex items-center gap-3">' +

      // Checkbox to toggle completion
      '<input type="checkbox" class="custom-checkbox" ' +
        (task.completed ? 'checked' : '') +
        ' title="Mark as ' + (task.completed ? 'incomplete' : 'complete') + '" />' +

      // Task text
      '<span class="task-text flex-1 text-sm text-gray-800 dark:text-gray-200 break-words">' +
        escapeHTML(task.text) +
      '</span>' +

      // Action buttons
      '<div class="flex items-center gap-1 shrink-0">' +

        // Edit button
        '<button class="edit-btn p-1.5 rounded-lg text-gray-400 hover:text-violet-400 hover:bg-violet-500/10 transition-all duration-200" title="Edit task">' +
          '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">' +
            '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" ' +
                  'd="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>' +
          '</svg>' +
        '</button>' +

        // Delete button
        '<button class="delete-btn p-1.5 rounded-lg text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200" title="Delete task">' +
          '<svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">' +
            '<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" ' +
                  'd="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>' +
          '</svg>' +
        '</button>' +

      '</div>' +
    '</div>' +

    // BOTTOM ROW: Priority Badge + Category + Due Date
    '<div class="flex items-center gap-2 mt-3 flex-wrap">' +

      // Priority badge
      '<span class="' + priorityClass + ' text-xs font-medium px-2 py-0.5 rounded-full">' +
        priorityLabel +
      '</span>' +

      // Category tag
      '<span class="text-xs text-gray-400 dark:text-gray-500 flex items-center gap-1">' +
        categoryEmoji +
        '<span class="capitalize">' + task.category + '</span>' +
      '</span>' +

      // Due date (only shown if set)
      dueDateHTML +

      // Drag handle
      '<span class="ml-auto cursor-grab text-gray-500 dark:text-gray-600 hover:text-gray-300 transition-colors" title="Drag to reorder">' +
        '<svg class="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">' +
          '<circle cx="9" cy="6" r="1.5"/>' +
          '<circle cx="15" cy="6" r="1.5"/>' +
          '<circle cx="9" cy="12" r="1.5"/>' +
          '<circle cx="15" cy="12" r="1.5"/>' +
          '<circle cx="9" cy="18" r="1.5"/>' +
          '<circle cx="15" cy="18" r="1.5"/>' +
        '</svg>' +
      '</span>' +

    '</div>';

  // --- ATTACH EVENT LISTENERS ---
  // We need to tell each button what to do when clicked

  // Checkbox: Toggle task completion
  var checkbox = taskEl.querySelector('.custom-checkbox');
  checkbox.addEventListener('change', function() {
    toggleTask(task.id);
  });

  // Edit button: Switch to edit mode
  var editBtn = taskEl.querySelector('.edit-btn');
  editBtn.addEventListener('click', function() {
    startEditing(task, taskEl);
  });

  // Delete button: Remove the task
  var deleteBtn = taskEl.querySelector('.delete-btn');
  deleteBtn.addEventListener('click', function() {
    // Add a fade-out animation before deleting
    taskEl.style.transform = 'scale(0.95)';
    taskEl.style.opacity = '0';

    // Wait for the animation to finish (300ms), then delete
    setTimeout(function() {
      deleteTask(task.id);
    }, 300);
  });

  // --- DRAG & DROP EVENT LISTENERS ---
  taskEl.addEventListener('dragstart', function(e) {
    handleDragStart(e, task.id);
  });

  taskEl.addEventListener('dragover', function(e) {
    handleDragOver(e);
  });

  taskEl.addEventListener('drop', function(e) {
    handleDrop(e, task.id);
  });

  taskEl.addEventListener('dragend', function() {
    handleDragEnd();
  });

  taskEl.addEventListener('dragleave', function(e) {
    e.currentTarget.classList.remove('drag-over');
  });

  return taskEl;
}


/**
 * Switch a task to "edit mode".
 * Replaces the task text with an input field.
 *
 * @param {Object} task   - The task being edited
 * @param {HTMLElement} taskEl - The task's DOM element
 */
function startEditing(task, taskEl) {
  // Find the text element
  var textEl = taskEl.querySelector('.task-text');

  // Replace the text with an input field
  var input = document.createElement('input');
  input.type = 'text';
  input.value = task.text;
  input.className = 'flex-1 bg-transparent border border-violet-500/50 rounded-lg px-3 py-1 text-sm text-gray-800 dark:text-white outline-none focus:border-violet-400 transition-colors';

  // Replace the text element with the input
  textEl.replaceWith(input);

  // Focus the input and select all text
  input.focus();
  input.select();

  /**
   * Save the edit when the user:
   * 1. Presses Enter
   * 2. Clicks away (blur event)
   */
  var saved = false; // Prevent double-save

  function saveEdit() {
    if (saved) return; // Don't save twice
    saved = true;

    var newText = input.value.trim();

    if (newText !== '') {
      editTask(task.id, newText);
    } else {
      // If empty, revert to original text
      renderTasks();
    }
  }

  // Save on Enter key
  input.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') {
      saveEdit();
    }
    // Cancel on Escape key
    if (e.key === 'Escape') {
      saved = true; // Prevent blur from saving
      renderTasks(); // Re-render without saving
    }
  });

  // Save when clicking away
  input.addEventListener('blur', saveEdit);
}


/**
 * Escape HTML special characters to prevent XSS attacks.
 *
 * WHY? If a user types something like <script>alert('hack')</script>
 * as their task text, we don't want it to run as actual code!
 * This function converts special characters to safe HTML entities.
 *
 * @param {string} text - The text to escape
 * @returns {string} - The escaped text
 */
function escapeHTML(text) {
  var div = document.createElement('div');
  div.textContent = text; // textContent auto-escapes HTML
  return div.innerHTML;   // innerHTML gives us the escaped version
}


/**
 * Update the stats bar with current counts.
 */
function updateStats() {
  var total = tasks.length;
  var completed = tasks.filter(function(t) { return t.completed; }).length;
  var active = total - completed;

  totalCount.textContent = total;
  activeCount.textContent = active;
  completedCount.textContent = completed;
}


// ============================================
// SECTION 7: DRAG & DROP
// ============================================
// HTML5 has a built-in Drag & Drop API.
//
// HOW IT WORKS:
// 1. User grabs a task (dragstart) → we remember which task
// 2. User drags over another task (dragover) → we show a drop indicator
// 3. User drops the task (drop) → we reorder the array
// 4. Drag ends (dragend) → we clean up styles
//
// IMPORTANT: We must call e.preventDefault() in dragover
// to ALLOW dropping (by default, elements don't accept drops).

/**
 * Called when the user starts dragging a task.
 */
function handleDragStart(e, taskId) {
  // Remember which task is being dragged
  draggedTaskId = taskId;

  // Add visual feedback (task becomes transparent)
  e.currentTarget.classList.add('dragging');

  // This tells the browser we're dragging something
  // (required for drag & drop to work)
  e.dataTransfer.effectAllowed = 'move';
}

/**
 * Called when a dragged task is hovering over another task.
 */
function handleDragOver(e) {
  // CRITICAL: We must prevent the default behavior
  // to allow dropping on this element
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';

  // Add visual indicator (purple line above the target)
  e.currentTarget.classList.add('drag-over');
}

/**
 * Called when the user drops the task on a target.
 */
function handleDrop(e, targetId) {
  e.preventDefault();

  // Remove the visual indicator
  e.currentTarget.classList.remove('drag-over');

  // Don't do anything if we dropped on the same task
  if (draggedTaskId === targetId) return;

  // Find the positions of the dragged and target tasks
  var draggedIndex = tasks.findIndex(function(t) { return t.id === draggedTaskId; });
  var targetIndex = tasks.findIndex(function(t) { return t.id === targetId; });

  // If both tasks exist, reorder them
  if (draggedIndex !== -1 && targetIndex !== -1) {
    // Remove the dragged task from its current position
    // Array.splice(index, 1) removes 1 item at the given index
    // and returns an array of removed items
    var draggedTask = tasks.splice(draggedIndex, 1)[0];

    // Insert it at the target position
    // Array.splice(index, 0, item) inserts an item at the given index
    tasks.splice(targetIndex, 0, draggedTask);

    // Update the order property for all tasks
    tasks.forEach(function(task, index) {
      task.order = index;
    });

    saveTasks();
    renderTasks();
  }
}

/**
 * Called when the drag operation ends (drop or cancel).
 * Cleans up all visual feedback.
 */
function handleDragEnd() {
  draggedTaskId = null;

  // Remove 'dragging' and 'drag-over' classes from ALL task elements
  document.querySelectorAll('.dragging').forEach(function(el) {
    el.classList.remove('dragging');
  });
  document.querySelectorAll('.drag-over').forEach(function(el) {
    el.classList.remove('drag-over');
  });
}


// ============================================
// SECTION 8: THEME TOGGLE
// ============================================
// We switch between dark and light modes by
// adding/removing CSS classes on the <html> element.
//
// - Dark mode: <html class="dark">
// - Light mode: <html> (no dark class) + <body class="light-mode">

/**
 * Toggle between dark and light themes.
 */
function toggleTheme() {
  // Get the <html> element
  var html = document.documentElement;

  // Check if dark mode is currently active
  var isDark = html.classList.contains('dark');

  if (isDark) {
    // Switch to LIGHT mode
    html.classList.remove('dark');
    document.body.classList.add('light-mode');
    themeToggle.innerHTML = '🌙'; // Show moon (click to go dark)
    saveTheme('light');
  } else {
    // Switch to DARK mode
    html.classList.add('dark');
    document.body.classList.remove('light-mode');
    themeToggle.innerHTML = '☀️'; // Show sun (click to go light)
    saveTheme('dark');
  }
}

/**
 * Apply the saved theme when the app loads.
 */
function applyTheme() {
  var theme = loadTheme();
  var html = document.documentElement;

  if (theme === 'light') {
    html.classList.remove('dark');
    document.body.classList.add('light-mode');
    themeToggle.innerHTML = '🌙';
  } else {
    html.classList.add('dark');
    document.body.classList.remove('light-mode');
    themeToggle.innerHTML = '☀️';
  }
}


// ============================================
// SECTION 9 & 10: INITIALIZATION
// ============================================
// Everything starts here!
//
// We grab DOM references and attach event listeners
// INSIDE this function to make sure the HTML is fully
// loaded before we try to access any elements.
//
// WHY IS THIS IMPORTANT?
// If we try to find an element (getElementById) before
// the HTML is loaded, it returns NULL. Then calling
// null.addEventListener() throws an error and BREAKS
// the entire script — nothing works after that!

function initApp() {

  // ---- STEP 1: Grab DOM References ----
  // document.getElementById() finds an HTML element by its id.
  // We store references so we can use them throughout the app.

  // Form elements (where user adds new tasks)
  taskForm = document.getElementById('task-form');
  taskInput = document.getElementById('task-input');
  prioritySelect = document.getElementById('priority-select');
  categorySelect = document.getElementById('category-select');
  dueDateInput = document.getElementById('due-date-input');

  // Task display area
  taskList = document.getElementById('task-list');
  emptyState = document.getElementById('empty-state');

  // Filter elements
  searchInput = document.getElementById('search-input');
  filterStatus = document.getElementById('filter-status');
  filterPriority = document.getElementById('filter-priority');
  filterCategory = document.getElementById('filter-category');

  // Stats display
  totalCount = document.getElementById('total-count');
  activeCount = document.getElementById('active-count');
  completedCount = document.getElementById('completed-count');

  // Action buttons
  themeToggle = document.getElementById('theme-toggle');
  clearCompletedBtn = document.getElementById('clear-completed');


  // ---- STEP 2: Attach Event Listeners ----
  // Event listeners connect user actions (clicks, typing)
  // to our JavaScript functions.
  //
  // Syntax: element.addEventListener('eventType', functionToRun)

  // --- FORM SUBMISSION ---
  // When the user submits the "Add Task" form
  taskForm.addEventListener('submit', function(event) {
    // Prevent the default form behavior (which reloads the page!)
    event.preventDefault();

    // Get the values from the form inputs
    var text = taskInput.value.trim();        // .trim() removes whitespace
    var priority = prioritySelect.value;
    var category = categorySelect.value;
    var dueDate = dueDateInput.value;

    // Only add the task if the text is not empty
    if (text !== '') {
      addTask(text, priority, category, dueDate);

      // Clear the form inputs after adding
      taskInput.value = '';
      dueDateInput.value = '';
      // Keep priority and category at their current values (convenience)

      // Focus back on the text input for quick entry
      taskInput.focus();
    }
  });

  // --- SEARCH ---
  // Filter tasks as the user types in the search bar
  searchInput.addEventListener('input', function(event) {
    // event.target.value is whatever the user has typed
    filters.search = event.target.value;
    renderTasks();
  });

  // --- FILTER DROPDOWNS ---
  // When the user changes any filter dropdown, update filters and re-render
  filterStatus.addEventListener('change', function(event) {
    filters.status = event.target.value;
    renderTasks();
  });

  filterPriority.addEventListener('change', function(event) {
    filters.priority = event.target.value;
    renderTasks();
  });

  filterCategory.addEventListener('change', function(event) {
    filters.category = event.target.value;
    renderTasks();
  });

  // --- THEME TOGGLE BUTTON ---
  themeToggle.addEventListener('click', toggleTheme);

  // --- CLEAR COMPLETED BUTTON ---
  clearCompletedBtn.addEventListener('click', function() {
    // Only clear if there are completed tasks
    var completedTasks = tasks.filter(function(t) { return t.completed; });

    if (completedTasks.length > 0) {
      clearCompleted();
    }
  });


  // ---- STEP 3: Load Data & Render ----

  // Load saved tasks from localStorage
  loadTasks();

  // Apply saved theme (dark or light)
  applyTheme();

  // Display all tasks on the screen
  renderTasks();

  // Set today's date as the minimum for the date picker
  // (you can't set a due date in the past)
  var today = new Date().toISOString().split('T')[0]; // Format: "2026-07-25"
  dueDateInput.min = today;

  // Log a welcome message to the console (open DevTools → Console to see it)
  console.log('✅ TaskFlow initialized with', tasks.length, 'tasks');
}


// ============================================
// START THE APP!
// ============================================
// We check if the DOM is already loaded (in case our script
// runs late), otherwise we wait for DOMContentLoaded.
//
// This ensures initApp() ALWAYS runs, no matter when
// the browser loads our script.

if (document.readyState === 'loading') {
  // DOM is still loading → wait for it
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  // DOM is already loaded → run immediately
  initApp();
}
