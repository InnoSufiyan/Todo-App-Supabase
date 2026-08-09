// ==========================================
// Todo App
// ==========================================

const { createClient } = supabase

// Create a single supabase client for interacting with your database
const supabaseClient = createClient('https://xstlkhfqzxflejqjaebn.supabase.co', 'sb_publishable_CX08QKk5AW7XMHuF2V0pDQ_umbvpbZC')

// const usersData = await supabaseClient
//   .from("users")
//   .select(`
//     id,
//     email,
//     username
//   `);

// console.log(usersData, "==>> usersData")


// LocalStorage key
const STORAGE_KEY = "my_todos";


// Get elements
const todoInput = document.getElementById("todoInput");

const addTodoBtn = document.getElementById("addTodoBtn");

const todoList = document.getElementById("todoList");

const emptyState = document.getElementById("emptyState");

const totalCount = document.getElementById("totalCount");

const activeCount = document.getElementById("activeCount");

const completedCount = document.getElementById("completedCount");

const clearCompletedBtn =
  document.getElementById("clearCompletedBtn");

const filterButtons =
  document.querySelectorAll(".filter-btn");


// Current filter
let currentFilter = "all";


// Load todos from LocalStorage
let todos = await loadTodos();


// ==========================================
// LocalStorage Functions
// ==========================================

async function loadTodos() {

  const { data, error } = await supabaseClient
    .from('tododata')
    .select(`
      id,
      text,
      createdat,
      completed
    `)

  console.log(data, "==>> data")
  console.log(error, "==>> error")

  return data

  const savedTodos = localStorage.getItem(STORAGE_KEY);

  if (!savedTodos) {
    return [];
  }

  try {

    return JSON.parse(savedTodos);

  } catch (error) {

    console.error(
      "Could not load todos:",
      error
    );

    return [];
  }
}


function saveTodos() {

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(todos)
  );
}


// ==========================================
// Add Todo
// ==========================================

async function addTodo() {

  const text = todoInput.value.trim();


  // Don't add empty todo
  if (text === "") {

    todoInput.focus();

    return;
  }


  const newTodo = {

    id: Date.now(),

    text: text,

    completed: false,

    createdAt: new Date().toISOString()

  };


  // todos.push(newTodo);

  // supabase will save the record

  const { error } = await supabaseClient
    .from('tododata')
    .insert({
      completed: false,
      text: text,
      createdat: new Date().toISOString()
    })

  if (error) {
    console.log(error, "==>>> error")
    alert("Record doesn't Stored in Supabase")
  }

  // saveTodos();


  todoInput.value = "";

  todoInput.focus();


  await renderTodos();
}


// ==========================================
// Delete Todo
// ==========================================

async function deleteTodo(id) {

  const response = await supabaseClient
  .from('tododata')
  .delete()
  .eq('id', id)

  await renderTodos();
}





// ==========================================
// Edit Todo
// ==========================================

async function editTodo(id, todo) {


  const newText = prompt(
    "Edit your todo:",
    todo.text
  );


  if (newText === null) {
    return;
  }


  const trimmedText = newText.trim();


  if (trimmedText === "") {

    alert("Todo cannot be empty.");

    return;
  }

  const { error } = await supabaseClient
  .from('tododata')
  .update({ text: trimmedText })
  .eq('id', id)

  // todo.text = trimmedText;


  // saveTodos();

  await renderTodos();
}


// ==========================================
// Filter Todos
// ==========================================

async function getFilteredTodos() {

  console.log(currentFilter, "=>> currentFilter")

  todos = await loadTodos();

  if (currentFilter === "active") {

    return todos.filter(function (todo) {

      return !todo.completed;

    });

  }


  if (currentFilter === "completed") {

    return todos.filter(function (todo) {

      return todo.completed;

    });

  }

  console.log(todos, "==>> todos")

  return todos;
}


// ==========================================
// Render Todos
// ==========================================

async function renderTodos() {

  todoList.innerHTML = "";


  const filteredTodos = await getFilteredTodos();

  console.log(filteredTodos, "===>>> filteredTodos")


  // Empty state
  if (filteredTodos.length === 0) {

    emptyState.style.display = "block";

  } else {

    emptyState.style.display = "none";
  }


  // Create todo elements
  filteredTodos.forEach(function (todo) {

    const li = document.createElement("li");

    li.className = "todo-item";


    if (todo.completed) {

      li.classList.add("completed");

    }


    // Checkbox
    const checkbox = document.createElement("input");

    checkbox.type = "checkbox";

    checkbox.className = "todo-checkbox";

    checkbox.checked = todo.completed;


    checkbox.addEventListener(
      "change",
      async function () {

        await updateTodo(todo.id, todo.completed);

      }
    );


    // Text
    const span = document.createElement("span");

    span.className = "todo-text";

    span.textContent = todo.text;


    // Actions
    const actions = document.createElement("div");

    actions.className = "todo-actions";


    // Edit button
    const editButton =
      document.createElement("button");

    editButton.className = "edit-btn";

    editButton.innerHTML = "✏️";

    editButton.title = "Edit";


    editButton.addEventListener(
      "click",
      async function () {

        await editTodo(todo.id, todo);

      }
    );


    // Delete button
    const deleteButton =
      document.createElement("button");

    deleteButton.className = "delete-btn";

    deleteButton.innerHTML = "🗑️";

    deleteButton.title = "Delete";


    deleteButton.addEventListener(
      "click",
      async function () {

        await deleteTodo(todo.id);

      }
    );


    // Append buttons
    actions.appendChild(editButton);

    actions.appendChild(deleteButton);


    // Append everything
    li.appendChild(checkbox);

    li.appendChild(span);

    li.appendChild(actions);


    todoList.appendChild(li);

  });


  updateStats();
}

// Update Todo

async function updateTodo(todoId, completed) {
  const { error } = await supabaseClient
    .from('tododata')
    .update({ completed: !completed })
    .eq('id', todoId)
}


// ==========================================
// Update Stats
// ==========================================

function updateStats() {

  const total = todos.length;


  const completed =
    todos.filter(function (todo) {

      return todo.completed;

    }).length;


  const active = total - completed;


  totalCount.textContent = total;

  activeCount.textContent = active;

  completedCount.textContent = completed;
}


// ==========================================
// Clear Completed
// ==========================================

async function clearCompleted() {

  const response = await supabaseClient
  .from('tododata')
  .delete()
  .eq('completed', true)

  await renderTodos();
}


// ==========================================
// Event Listeners
// ==========================================


// Add button
addTodoBtn.addEventListener(
  "click",
  addTodo
);


// Enter key
todoInput.addEventListener(
  "keydown",
  function (event) {

    if (event.key === "Enter") {

      addTodo();

    }

  }
);


// Clear completed
clearCompletedBtn.addEventListener(
  "click",
  clearCompleted
);


// Filter buttons
filterButtons.forEach(function (button) {

  button.addEventListener(
    "click",
    async function () {

      // Remove active from all buttons
      filterButtons.forEach(
        function (btn) {

          btn.classList.remove("active");

        }
      );


      // Add active to clicked button
      button.classList.add("active");


      // Change filter
      currentFilter =
        button.dataset.filter;


      await renderTodos();

    }
  );

});


// ==========================================
// Initial Render
// ==========================================

await renderTodos();