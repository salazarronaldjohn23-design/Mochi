// Mochi dashboard: sample panels + microphone button, all in one file
(function () {
  "use strict";

  // ---------- Sample data ----------
  const events = [
    { time: "9:00 AM", title: "Research consultation" },
    { time: "1:30 PM", title: "Group study session" },
    { time: "4:00 PM", title: "Submit lab report" }
  ];
  const emails = [
    { from: "Prof. Santos", subject: "Chapter 1 feedback" },
    { from: "GitHub", subject: "Your Pages site is live" },
    { from: "Library", subject: "Book due reminder" }
  ];
  const tasks = [
    { text: "Revise research paper", done: false },
    { text: "Review for exam", done: false },
    { text: "Update Mochi dashboard", done: true }
  ];

  // ---------- Styles (injected so this works with any index.html) ----------
  const style = document.createElement("style");
  style.textContent =
    "#mochi-panels{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;padding:16px;}" +
    ".mochi-card{background:rgba(10,30,50,.85);border:1px solid #00d4ff;border-radius:12px;padding:14px;color:#dff6ff;font-family:sans-serif;box-shadow:0 0 12px rgba(0,212,255,.25);}" +
    ".mochi-card h2{margin:0 0 10px;font-size:18px;color:#00d4ff;}" +
    ".mochi-card ul{list-style:none;margin:0;padding:0;}" +
    ".mochi-card li{padding:8px 0;border-bottom:1px solid rgba(0,212,255,.2);font-size:15px;}" +
    ".mochi-card li:last-child{border-bottom:none;}" +
    ".mochi-sub{display:block;font-size:12px;opacity:.7;}" +
    ".mochi-done{text-decoration:line-through;opacity:.6;}" +
    "#micBtn{margin:12px 16px;padding:12px 18px;font-size:16px;border-radius:24px;border:1px solid #00d4ff;background:#062033;color:#dff6ff;}" +
    "#micText{margin:0 16px 12px;color:#9fe8ff;font-family:sans-serif;min-height:20px;}";
  document.head.appendChild(style);

  // ---------- Build panels ----------
  const panels = document.createElement("div");
  panels.id = "mochi-panels";
  document.body.insertBefore(panels, document.body.firstChild);

  function makeCard(title) {
    const card = document.createElement("div");
    card.className = "mochi-card";
    const h = document.createElement("h2");
    h.textContent = title;
    const ul = document.createElement("ul");
    card.appendChild(h);
    card.appendChild(ul);
    panels.appendChild(card);
    return ul;
  }

  const calList = makeCard("Calendar");
  const mailList = makeCard("Email");
  const taskList = makeCard("Tasks");

  function renderCalendar() {
    calList.innerHTML = "";
    events.forEach(function (e) {
      const li = document.createElement("li");
      li.textContent = e.title;
      const sub = document.createElement("span");
      sub.className = "mochi-sub";
      sub.textContent = e.time;
      li.appendChild(sub);
      calList.appendChild(li);
    });
  }

  function renderEmail() {
    mailList.innerHTML = "";
    emails.forEach(function (m) {
      const li = document.createElement("li");
      li.textContent = m.subject;
      const sub = document.createElement("span");
      sub.className = "mochi-sub";
      sub.textContent = "From: " + m.from;
      li.appendChild(sub);
      mailList.appendChild(li);
    });
  }

  function renderTasks() {
    taskList.innerHTML = "";
    tasks.forEach(function (t, i) {
      const li = document.createElement("li");
      li.textContent = (t.done ? "✓ " : "○ ") + t.text;
      if (t.done) li.className = "mochi-done";
      li.onclick = function () {
        tasks[i].done = !tasks[i].done;
        renderTasks();
      };
      taskList.appendChild(li);
    });
  }

  renderCalendar();
  renderEmail();
  renderTasks();

  // ---------- Microphone ----------
  let micBtn = document.getElementById("micBtn");
  let micText = document.getElementById("micText");

  if (!micBtn) {
    micBtn = document.createElement("button");
    micBtn.id = "micBtn";
    micBtn.textContent = "🎤 Talk to Mochi";
    document.body.appendChild(micBtn);
  }
  if (!micText) {
    micText = document.createElement("p");
    micText.id = "micText";
    document.body.appendChild(micText);
  }

  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

  if (!SR) {
    micText.textContent = "Mic not supported here. Try regular Safari.";
    return;
  }

  const rec = new SR();
  rec.lang = "en-US";
  rec.interimResults = false;
  rec.continuous = false;

  let listening = false;

  micBtn.onclick = function () {
    if (listening) {
      rec.stop();
      return;
    }
    try {
      rec.start();
      listening = true;
      micText.textContent = "Listening...";
    } catch (err) {
      micText.textContent = "Could not start mic: " + err.message;
    }
  };

  rec.onresult = function (e) {
    const said = e.results[0][0].transcript;
    micText.textContent = "You said: " + said;

    // Voice command: say "add task buy milk" to add a task
    const lower = said.toLowerCase();
    if (lower.indexOf("add task") === 0) {
      const newTask = said.slice(8).trim();
      if (newTask) {
        tasks.push({ text: newTask, done: false });
        renderTasks();
        micText.textContent = "Added task: " + newTask;
      }
    }
  };

  rec.onerror = function (e) {
    listening = false;
    if (e.error === "not-allowed" || e.error === "service-not-allowed") {
      micText.textContent =
        "Mic blocked. In Safari, tap the aA button, then Website Settings, then allow Microphone.";
    } else {
      micText.textContent = "Mic error: " + e.error;
    }
  };

  rec.onend = function () {
    listening = false;
  };
})();
