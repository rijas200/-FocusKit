
// FocusKit - Main Application

// ---------- Calculator ----------
const display = document.getElementById("calcDisplay");
let expression = "";

function calculate(input) {
  const tokens = input.match(/\d+(?:\.\d+)?|[+\-*/]/g);
  if (!tokens || tokens.join("") !== input) throw Error("Invalid");

  const values = [];
  const ops = [];
  const precedence = { "+": 1, "-": 1, "*": 2, "/": 2 };

  function apply() {
    const op = ops.pop();
    const b = values.pop();
    const a = values.pop();
    if (a === undefined || b === undefined) throw Error("Invalid");
    if (op === "+") values.push(a + b);
    if (op === "-") values.push(a - b);
    if (op === "*") values.push(a * b);
    if (op === "/") {
      if (b === 0) throw Error("Divide by zero");
      values.push(a / b);
    }
  }

  let expectingNumber = true;

  for (const token of tokens) {
    if (!isNaN(token)) {
      if (!expectingNumber) throw Error("Invalid");
      values.push(Number(token));
      expectingNumber = false;
    } else {
      if (expectingNumber) {
        if (token === "-" && (values.length === 0 || ops.length)) {
          values.push(0);
        } else {
          throw Error("Invalid");
        }
      }
      while (ops.length && precedence[ops.at(-1)] >= precedence[token]) apply();
      ops.push(token);
      expectingNumber = true;
    }
  }

  if (expectingNumber) throw Error("Invalid");
  while (ops.length) apply();
  if (values.length !== 1 || !Number.isFinite(values[0])) throw Error("Invalid");
  return Number(values[0].toPrecision(12));
}

document.querySelectorAll("[data-calc]").forEach(button => {
  button.addEventListener("click", () => {
    const key = button.dataset.calc;

    if (key === "clear") {
      expression = "";
      display.value = "0";
      return;
    }

    if (key === "=") {
      try {
        expression = String(calculate(expression));
        display.value = expression;
      } catch {
        display.value = "Error";
        expression = "";
      }
      return;
    }

    if (expression.length >= 40) return;
    expression += key;
    display.value = expression;
  });
});

// ---------- Word Counter ----------
const wordInput = document.getElementById("wordInput");

wordInput.addEventListener("input", () => {
  const text = wordInput.value.trim();

  document.getElementById("words").textContent =
    text ? text.split(/\s+/).length : 0;

  document.getElementById("characters").textContent =
    wordInput.value.length;

  document.getElementById("sentences").textContent =
    text ? (text.match(/[.!?]+(?=\s|$)/g) || []).length : 0;
});

// ---------- Task Manager ----------
const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const taskList = document.getElementById("taskList");

let tasks = JSON.parse(localStorage.getItem("focuskit-tasks") || "[]");

function saveTasks() {
  localStorage.setItem("focuskit-tasks", JSON.stringify(tasks));
}

function renderTasks() {
  taskList.replaceChildren();

  tasks.forEach((task, index) => {
    const li = document.createElement("li");
    if (task.done) li.classList.add("done");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.done;
    checkbox.style.width = "auto";

    checkbox.addEventListener("change", () => {
      tasks[index].done = checkbox.checked;
      saveTasks();
      renderTasks();
    });

    const span = document.createElement("span");
    span.textContent = task.text;

    const remove = document.createElement("button");
    remove.textContent = "×";
    remove.setAttribute("aria-label", "Delete task");
    remove.addEventListener("click", () => {
      tasks.splice(index, 1);
      saveTasks();
      renderTasks();
    });

    li.append(checkbox, span, remove);
    taskList.appendChild(li);
  });
}

taskForm.addEventListener("submit", event => {
  event.preventDefault();
  const text = taskInput.value.trim();
  if (!text) return;

  tasks.push({ text, done: false });
  taskInput.value = "";
  saveTasks();
  renderTasks();
});

document.getElementById("clearTasks").addEventListener("click", () => {
  tasks = tasks.filter(task => !task.done);
  saveTasks();
  renderTasks();
});

renderTasks();

// ---------- Quick Notes ----------
const notes = document.getElementById("notes");
const saveStatus = document.getElementById("saveStatus");

notes.value = localStorage.getItem("focuskit-notes") || "";

notes.addEventListener("input", () => {
  localStorage.setItem("focuskit-notes", notes.value);
  saveStatus.textContent = "✓ Saved in this browser";
});

// ---------- Unit Converter ----------
const unitValue = document.getElementById("unitValue");
const unitType = document.getElementById("unitType");
const unitResult = document.getElementById("unitResult");

function convert() {
  const value = Number(unitValue.value);

  if (unitValue.value.trim() === "" || !Number.isFinite(value)) {
    unitResult.textContent = "Enter a valid number";
    return;
  }

  const conversions = {
    km: value * 0.621371,
    mi: value * 1.609344,
    kg: value * 2.204623,
    lb: value * 0.453592,
    cm: value * 0.393701,
    in: value * 2.54,
    c: value * 9 / 5 + 32,
    f: (value - 32) * 5 / 9
  };

  unitResult.textContent = conversions[unitType.value].toFixed(2);
}

unitValue.addEventListener("input", convert);
unitType.addEventListener("change", convert);
convert();
