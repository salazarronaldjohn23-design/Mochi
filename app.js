<button id="micBtn">🎤 Talk to Mochi</button>
<p id="micText"></p>
(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var pad = function (n) { return String(n).padStart(2, "0"); };

  /* ---------- Clock and greeting ---------- */
  function tick() {
    var now = new Date();
    $("time").textContent = pad(now.getHours()) + ":" + pad(now.getMinutes());
    $("secs").textContent = pad(now.getSeconds());
    $("date").textContent = now.toLocaleDateString(undefined, {
      weekday: "long", month: "long", day: "numeric", year: "numeric"
    });
    var h = now.getHours();
    $("greeting").textContent =
      (h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening") + ". Mochi is online.";
  }
  tick();
  setInterval(tick, 1000);

  /* ---------- Calendar (sample data, replace with a real source) ---------- */
  var agenda = [
    { day: 0, time: "09:00", title: "Plan the day with Mochi" },
    { day: 0, time: "14:00", title: "Focus block: priority task" },
    { day: 5, time: "All day", title: "Holiday: Feast of the Immaculate Conception" }
  ];

  function renderAgenda() {
    var list = $("agenda");
    list.innerHTML = "";
    agenda.forEach(function (e) {
      var d = new Date();
      d.setDate(d.getDate() + e.day);
      var li = document.createElement("li");
      if (e.day === 0) li.className = "today";
      var when = document.createElement("span");
      when.className = "when";
      when.textContent = e.day === 0 ? e.time : d.toLocaleDateString(undefined, { weekday: "short", day: "numeric" });
      var what = document.createElement("span");
      what.textContent = e.title;
      li.appendChild(when);
      li.appendChild(what);
      list.appendChild(li);
    });
  }
  renderAgenda();

  /* ---------- Tasks ---------- */
  var KEY = "mochi.tasks";
  var tasks = [];

  try { tasks = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { tasks = []; }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(tasks)); } catch (e) { /* storage unavailable */ }
  }

  function renderTasks() {
    var list = $("tasks");
    list.innerHTML = "";
    if (!tasks.length) {
      var empty = document.createElement("li");
      empty.className = "empty";
      empty.textContent = "No tasks yet. Type one below the clock and press Add task.";
      list.appendChild(empty);
    }
    tasks.forEach(function (t, i) {
      var li = document.createElement("li");
      li.className = "task" + (t.done ? " done" : "");

      var box = document.createElement("input");
      box.type = "checkbox";
      box.id = "t" + t.id;
      box.checked = t.done;
      box.addEventListener("change", function () { t.done = box.checked; save(); renderTasks(); });

      var label = document.createElement("label");
      label.htmlFor = box.id;
      label.textContent = t.text;

      var del = document.createElement("button");
      del.className = "del";
      del.type = "button";
      del.setAttribute("aria-label", "Delete task: " + t.text);
      del.textContent = "\u00d7";
      del.addEventListener("click", function () { tasks.splice(i, 1); save(); renderTasks(); });

      li.appendChild(box);
      li.appendChild(label);
      li.appendChild(del);
      list.appendChild(li);
    });

    var open = tasks.filter(function (t) { return !t.done; }).length;
    $("count").textContent = tasks.length ? "(" + open + " open)" : "";
    $("brief").textContent = open
      ? "You have " + open + " open task" + (open === 1 ? "" : "s") + " and " +
        agenda.filter(function (e) { return e.day === 0; }).length + " events today."
      : "Nothing pending. Add your first task to get started.";
  }

  $("cmd").addEventListener("submit", function (ev) {
    ev.preventDefault();
    var input = $("cmd-in");
    var text = input.value.replace(/^add( a)?( task)?:?\s*/i, "").trim();
    if (!text) return;
    tasks.push({ id: Date.now(), text: text, done: false });
    input.value = "";
    save();
    renderTasks();
  });
  const micBtn = document.getElementById("micBtn");
const micText = document.getElementById("micText");
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

if (!SR) {
  micText.textContent = "Mic not supported here.";
} else {
  const rec = new SR();
  rec.lang = "en-US";
  micBtn.onclick = () => {
    try { rec.start(); micText.textContent = "Listening..."; } catch (e) {}
  };
  rec.onresult = (e) => {
    micText.textContent = e.results[0][0].transcript;
  };
  rec.onerror = (e) => {
    micText.textContent = "Mic error: " + e.error;
  };
}

  renderTasks();
})();
