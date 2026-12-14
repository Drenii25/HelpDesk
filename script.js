// ---------- Data ----------
const defaultTickets = [
  {
    id: "TKT-001",
    subject: "Cannot access student portal",
    date: "May 24, 2025",
    status: "Open",
    priority: "High",
    icon: "🎓",
    time: "2h ago",
  },
  {
    id: "TKT-002",
    subject: "Wifi not working in block A",
    date: "June 17, 2025",
    status: "In progress",
    priority: "Medium",
    icon: "📶",
    time: "6h ago",
  },
  {
    id: "TKT-003",
    subject: "Password reset not working",
    date: "May 24, 2025",
    status: "Resolved",
    priority: "Low",
    icon: " ",
    time: "1d ago",
  },
  {
    id: "TKT-004",
    subject: "Email not syncing on mobile",
    date: "July 17, 2025",
    status: "Closed",
    priority: "",
    icon: "✉️",
    time: "3d ago",
  },
];
const defaultChat = {
  "TKT-001": [
    {
      from: "client",
      time: "May 24, 10:30 AM",
      text: 'I am unable to access the student portal. It shows an error message "Session Expired". Please help',
    },
    {
      from: "support",
      time: "May 24, 10:31 AM",
      text: "Hi Dear Client.<br><br>We are checking te issue. Please try clearing your browser cache and let us know.",
    },
    { from: "client", time: "May 24, 10:31 AM", text: "I tried but the issue still pressist." },
    {
      from: "support",
      time: "May 24, 10:32 AM",
      text: "We have reset your session. Please try again now.",
    },
  ],
};
let tickets = JSON.parse(localStorage.getItem("hd_tickets")) || defaultTickets;
let chats = JSON.parse(localStorage.getItem("hd_chats")) || defaultChat;
let currentTicket = "TKT-001";
let filter = "All";
const save = () => {
  localStorage.setItem("hd_tickets", JSON.stringify(tickets));
  localStorage.setItem("hd_chats", JSON.stringify(chats));
};
const $ = (s) => document.querySelector(s);

// ---------- Navigation ----------
const appScreens = ["home", "tickets", "create", "profile"];
function go(id) {
  document.querySelectorAll(".screen").forEach((s) => s.classList.remove("active"));
  $("#" + id).classList.add("active");
  $("#nav").classList.toggle("show", appScreens.includes(id));
  document
    .querySelectorAll(".nav button")
    .forEach((b) => b.classList.toggle("active", b.dataset.go === id));
  if (id === "home") renderHome();
  if (id === "tickets") renderList();
  if (id === "chat") renderChat();
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-go]");
  if (t) {
    e.preventDefault();
    go(t.dataset.go);
  }
});

// Splash -> login
setTimeout(() => go("login"), 2500);
$("#splash").addEventListener("click", () => go("login"));

// Show/hide password
document.querySelectorAll(".eye").forEach((b) =>
  b.addEventListener("click", () => {
    const i = b.previousElementSibling;
    i.type = i.type === "password" ? "text" : "password";
  }),
);

// ---------- Auth ----------
function setUser(name, email) {
  document.querySelectorAll(".userName").forEach((el) => (el.textContent = name));
  if (email) $("#pEmail").textContent = email;
}
$("#loginForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const email = $("#loginEmail").value;
  setUser(localStorage.getItem("hd_name") || "Dren Hoxha", email);
  go("home");
});
$("#faceBtn").addEventListener("click", () => {
  const face = $("#face"),
    icon = $("#faceIcon");
  icon.textContent = "☺";
  face.classList.add("show");
  setTimeout(() => (icon.textContent = "✓"), 1200);
  setTimeout(() => {
    face.classList.remove("show");
    go("home");
  }, 2000);
});
$("#signupForm").addEventListener("submit", (e) => {
  e.preventDefault();
  if ($("#p1").value !== $("#p2").value) {
    $("#suErr").textContent = "Passwords do not match";
    return;
  }
  $("#suErr").textContent = "";
  localStorage.setItem("hd_name", $("#suName").value);
  setUser($("#suName").value);
  go("home");
});

// ---------- Home ----------
function renderHome() {
  $("#sAll").textContent = tickets.length;
  $("#sOpen").textContent = tickets.filter((t) => t.status === "Open").length;
  $("#sProg").textContent = tickets.filter((t) => t.status === "In progress").length;
  $("#sRes").textContent = tickets.filter((t) => t.status === "Resolved").length;
  $("#recent").innerHTML = tickets
    .slice(0, 3)
    .map(
      (t) => `
    <div class="recent" data-id="${t.id}">
      <div class="ic">${t.icon}</div>
      <div class="info">${t.subject}<small>#${t.id}</small></div>
      <div class="r"><span class="badge b-${t.status.replace(" ", "")}">${t.status}</span><br>${t.time}</div>
    </div>`,
    )
    .join("");
}

// ---------- Ticket list ----------
function renderList() {
  const q = $("#tSearch").value.toLowerCase();
  const list = tickets.filter(
    (t) =>
      (filter === "All" || t.status === filter) &&
      (t.subject.toLowerCase().includes(q) || t.id.toLowerCase().includes(q)),
  );
  $("#list").innerHTML = list.length
    ? list
        .map(
          (t) => `
    <div class="ticket" data-id="${t.id}">
      <div><span class="id">#${t.id}</span><b>${t.subject}</b><small>${t.date}</small></div>
      <div class="r"><span class="badge b-${t.status.replace(" ", "")}">${t.status}</span><br>
      ${t.priority ? `<span class="p-${t.priority}"><span class="dot"></span>${t.priority}</span>` : ""}</div>
    </div>`,
        )
        .join("")
    : `<p class="empty">No tickets found</p>`;
}
document.querySelectorAll(".tabs button").forEach((b) =>
  b.addEventListener("click", () => {
    document.querySelectorAll(".tabs button").forEach((x) => x.classList.remove("active"));
    b.classList.add("active");
    filter = b.dataset.f;
    renderList();
  }),
);
$("#tSearch").addEventListener("input", renderList);
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-id]");
  if (t) {
    currentTicket = t.dataset.id;
    go("chat");
  }
});

// ---------- Create ticket ----------
let priority = "Medium";
document.querySelectorAll(".prio button").forEach((b) =>
  b.addEventListener("click", () => {
    document.querySelectorAll(".prio button").forEach((x) => x.classList.remove("active"));
    b.classList.add("active");
    priority = b.dataset.p;
  }),
);
$("#tFile").addEventListener("change", (e) => {
  const f = e.target.files[0];
  if (f && f.size > 10 * 1024 * 1024) {
    alert("File is larger than 10MB");
    e.target.value = "";
    return;
  }
  $("#fname").textContent = f ? f.name : "Add file";
});
$("#ticketForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const num = String(tickets.length + 1).padStart(3, "0");
  tickets.unshift({
    id: "TKT-" + num,
    subject: $("#tSub").value,
    date: new Date().toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    }),
    status: "Open",
    priority,
    icon: "🛠",
    time: "just now",
  });
  save();
  e.target.reset();
  $("#fname").textContent = "Add file";
  alert("Ticket submitted!");
  go("tickets");
});

// ---------- Chat ----------
function renderChat() {
  $("#chatId").textContent = "#" + currentTicket;
  const msgs = chats[currentTicket] || [];
  $("#msgs").innerHTML = msgs.length
    ? msgs
        .map(
          (m) => `
    <div class="msg ${m.from}">
      <div class="av">${m.from === "client" ? "🧑" : "🎧"}</div>
      <div class="bubble"><div class="h">${m.from === "client" ? "Client" : "Support Team"}<span>${m.time}</span></div>${m.text}</div>
    </div>`,
        )
        .join("")
    : `<p class="empty">No messages yet. Start the conversation!</p>`;
  $("#msgs").scrollTop = $("#msgs").scrollHeight;
}
$("#chatForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const text = $("#chatInput").value.trim();
  if (!text) return;
  const time = new Date().toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
  (chats[currentTicket] ||= []).push({ from: "client", time, text: text.replace(/</g, "&lt;") });
  $("#chatInput").value = "";
  save();
  renderChat();
  setTimeout(() => {
    chats[currentTicket].push({
      from: "support",
      time,
      text: "Thanks for your message! Our team will reply shortly.",
    });
    save();
    renderChat();
  }, 1200);
});
