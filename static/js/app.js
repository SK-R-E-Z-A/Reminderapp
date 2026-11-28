"use strict";

const $ = (sel) => document.querySelector(sel);
let items = [];
const filters = { status: "all", category: "", q: "", due: "", sort: "due" };
let editingId = null;
const notified = new Set(JSON.parse(localStorage.getItem("notified") || "[]"));
const PRIO_RANK = { high: 0, medium: 1, low: 2 };

async function api(path, opts = {}) {
  const res = await fetch(path, { headers: { "Content-Type": "application/json" }, ...opts });
  if (!res.ok) {
    let msg = res.statusText;
    try {
      const body = await res.json();
      msg = typeof body.error === "string" ? body.error : JSON.stringify(body.error);
    } catch {}
    throw new Error(msg);
  }
  return res.status === 204 ? null : res.json();
}

function toast(msg, kind = "") {
  const t = document.createElement("div");
  t.className = "toast " + kind;
  t.textContent = msg;
  $("#toasts").appendChild(t);
  setTimeout(() => t.classList.add("out"), 3000);
  setTimeout(() => t.remove(), 3400);
}

function chip(parent, cls, text) {
  const s = document.createElement("span");
  s.className = "chip " + cls;
  s.textContent = text;
  parent.appendChild(s);
}

function makeButton(text, cls, fn) {
  const b = document.createElement("button");
  b.className = cls;
  b.textContent = text;
  b.onclick = fn;
  return b;
}

function localInput(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
}

function fmtDue(iso) {
  const d = new Date(iso);
  const sameDay = d.toDateString() === new Date().toDateString();
  const time = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  return sameDay ? time : d.toLocaleDateString([], { month: "short", day: "numeric" }) + " · " + time;
}

function dueBucket(r) {
  if (!r.due) return null;
  const d = new Date(r.due);
  const startToday = new Date();
  startToday.setHours(0, 0, 0, 0);
  if (d < startToday) return "overdue";
  if (d < new Date(startToday.getTime() + 86400000)) return "today";
  return "upcoming";
}

function filtered() {
  const out = items.filter((r) => {
    if (filters.status === "open" && r.completed) return false;
    if (filters.status === "completed" && !r.completed) return false;
    if (filters.category && (r.category || "").toLowerCase() !== filters.category) return false;
    if (filters.due && (r.completed || dueBucket(r) !== filters.due)) return false;
    if (filters.q && !((r.title || "") + " " + (r.notes || "")).toLowerCase().includes(filters.q)) return false;
    return true;
  });
  out.sort((a, b) => {
    const ad = new Date(a.due || Infinity), bd = new Date(b.due || Infinity);
    if (filters.sort === "created") return new Date(b.createdAt) - new Date(a.createdAt);
    if (filters.sort === "priority") return (PRIO_RANK[a.priority] - PRIO_RANK[b.priority]) || ad - bd;
    return ad - bd || PRIO_RANK[a.priority] - PRIO_RANK[b.priority];
  });
  return out;
}

function renderItem(r) {
  const li = document.createElement("li");
  li.className = "item" + (r.completed ? " completed" : "");

  const check = makeButton(r.completed ? "✓" : "", "check" +
    (r.completed && r.completedAt && Date.now() - new Date(r.completedAt) < 1500 ? " pop" : ""),
    () => toggleDone(r.id));
  check.title = r.completed ? "Reopen" : "Mark done";

  const body = document.createElement("div");
  body.className = "item-body";
  const title = document.createElement("div");
  title.className = "item-title";
  title.textContent = r.title;
  body.appendChild(title);
  if (r.notes) {
    const notes = document.createElement("div");
    notes.className = "item-notes";
    notes.textContent = r.notes;
    body.appendChild(notes);
  }
  const meta = document.createElement("div");
  meta.className = "meta";
  if (r.category) chip(meta, "cat", r.category);
  chip(meta, "prio " + (r.priority || "medium"), r.priority || "medium");
  const bucket = r.completed ? null : dueBucket(r);
  if (bucket) {
    const b = document.createElement("span");
    b.className = "due " + bucket;
    b.textContent = (bucket === "overdue" ? "Overdue · " : bucket === "today" ? "Today · " : "") + fmtDue(r.due);
    meta.appendChild(b);
  }
  body.appendChild(meta);

  const actions = document.createElement("div");
  actions.className = "item-actions";
  actions.append(
    makeButton("Edit", "btn ghost small", () => openEditor(r)),
    makeButton("Delete", "btn ghost small danger", () => removeItem(r)),
  );

  li.append(check, body, actions);
  return li;
}

function render() {
  const visible = filtered();
  const list = $("#list");
  list.innerHTML = "";
  for (const r of visible) list.appendChild(renderItem(r));
  const empty = $("#empty");
  empty.hidden = visible.length > 0;
  if (items.length === 0) $("#empty-text").textContent = "No reminders yet. Press + New to add one.";
  else $("#empty-text").textContent = "No reminders match your filters.";
  renderStats();
  renderCategories();
}

function renderStats() {
  const total = items.length;
  const open = items.filter((r) => !r.completed).length;
  const overdue = items.filter((r) => !r.completed && dueBucket(r) === "overdue").length;
  $("#stats").innerHTML =
    `<span class="stat"><b>${total}</b> total</span>` +
    `<span class="stat"><b>${open}</b> open</span>` +
    `<span class="stat"><b>${total - open}</b> done</span>` +
    `<span class="stat ${overdue ? "warn" : ""}"><b>${overdue}</b> overdue</span>`;
}

function renderCategories() {
  const sel = $("#category");
  const cats = [...new Set(items.map((r) => r.category).filter(Boolean))].sort();
  sel.innerHTML = '<option value="">All categories</option>' +
    cats.map((c) => `<option${c === sel.value ? " selected" : ""} value="${c.replace(/"/g, "&quot;")}">${c.replace(/</g, "&lt;")}</option>`).join("");
  $("#category-options").innerHTML = cats.map((c) => `<option value="${c.replace(/"/g, "&quot;")}">`).join("");
  filters.category = sel.value;
}

async function toggleDone(id) {
  const r = items.find((x) => x.id === id);
  try {
    const updated = await api(`/api/reminders/${id}`, { method: "PATCH", body: JSON.stringify({ completed: !r.completed }) });
    Object.assign(r, updated);
    render();
    if (updated.completed) toast(`Done — ${r.title}`, "ok");
    else toast(`Reopened — ${r.title}`);
  } catch (e) { toast(e.message, "err"); }
}

async function removeItem(r) {
  if (!confirm(`Delete "${r.title}"?`)) return;
  try {
    await api(`/api/reminders/${r.id}`, { method: "DELETE" });
    items = items.filter((x) => x.id !== r.id);
    render();
    toast(`Deleted — ${r.title}`);
  } catch (e) { toast(e.message, "err"); }
}

async function clearCompleted() {
  const n = items.filter((r) => r.completed).length;
  if (!n || !confirm(`Remove ${n} completed reminder${n > 1 ? "s" : ""}?`)) return;
  try {
    await api("/api/reminders/completed", { method: "DELETE" });
    items = items.filter((r) => !r.completed);
    render();
    toast("Cleared completed", "ok");
  } catch (e) { toast(e.message, "err"); }
}

function openEditor(r = null) {
  editingId = r ? r.id : null;
  $("#editor-title").textContent = r ? "Edit reminder" : "New reminder";
  $("#f-title").value = r ? r.title : "";
  $("#f-notes").value = r ? r.notes : "";
  $("#f-category").value = r ? r.category : "";
  $("#f-priority").value = r ? r.priority : "medium";
  $("#f-due").value = localInput(r && r.due);
  $("#f-remind").value = localInput(r && r.remindAt);
  $("#editor").showModal();
}

function saveEditor() {
  const data = {
    title: $("#f-title").value,
    notes: $("#f-notes").value,
    category: $("#f-category").value,
    priority: $("#f-priority").value,
    due: $("#f-due").value ? new Date($("#f-due").value).toISOString() : null,
    remindAt: $("#f-remind").value ? new Date($("#f-remind").value).toISOString() : null,
  };
  if (data.remindAt && "Notification" in window && Notification.permission === "default") {
    Notification.requestPermission();
  }
  (async () => {
    try {
      if (editingId) {
        const updated = await api(`/api/reminders/${editingId}`, { method: "PATCH", body: JSON.stringify(data) });
        Object.assign(items.find((x) => x.id === editingId), updated);
        toast(`Updated — ${updated.title}`, "ok");
      } else {
        items.push(await api("/api/reminders", { method: "POST", body: JSON.stringify(data) }));
        toast(`Added — ${data.title}`, "ok");
      }
      render();
    } catch (e) { toast(e.message, "err"); }
    finally { editingId = null; }
  })();
}

function tick() {
  const nowMs = Date.now();
  for (const r of items) {
    if (r.completed || !r.remindAt || notified.has(r.id)) continue;
    if (new Date(r.remindAt).getTime() <= nowMs) {
      notified.add(r.id);
      localStorage.setItem("notified", JSON.stringify([...notified]));
      if ("Notification" in window && Notification.permission === "granted") {
        new Notification(r.title, { body: r.notes || "Time's up", tag: r.id });
      } else {
        toast(`⏰ ${r.title}`, "due");
      }
    }
  }
}

function applyTheme(mode) {
  document.documentElement.classList.toggle("dark", mode === "dark");
  $("#theme-toggle").textContent = mode === "dark" ? "☀" : "◐";
  localStorage.setItem("theme", mode);
}

function init() {
  $("#add").onclick = () => openEditor();
  $("#editor-cancel").onclick = () => $("#editor").close();
  $("#editor").addEventListener("close", () => {
    if ($("#editor").returnValue === "submit") saveEditor();
  });
  $("#search").addEventListener("input", (e) => { filters.q = e.target.value.trim().toLowerCase(); render(); });
  $("#due").onchange = (e) => { filters.due = e.target.value; render(); };
  $("#sort").onchange = (e) => { filters.sort = e.target.value; render(); };
  $("#category").onchange = (e) => { filters.category = e.target.value; render(); };
  document.querySelectorAll("#status-tabs button").forEach((b) => {
    b.onclick = () => {
      document.querySelectorAll("#status-tabs button").forEach((x) => x.classList.toggle("active", x === b));
      filters.status = b.dataset.status;
      render();
    };
  });
  $("#clear-completed").onclick = clearCompleted;
  $("#theme-toggle").onclick = () => applyTheme(document.documentElement.classList.contains("dark") ? "light" : "dark");
  document.addEventListener("keydown", (e) => {
    if (e.key === "/" && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) {
      e.preventDefault();
      $("#search").focus();
    }
  });
  applyTheme(localStorage.getItem("theme") || "light");
}

init();
(async () => {
  try { items = await api("/api/reminders"); render(); tick(); }
  catch (e) { toast("Load failed: " + e.message, "err"); }
})();
setInterval(tick, 30000);
