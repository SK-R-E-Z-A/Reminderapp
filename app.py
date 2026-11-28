import json
import os
import uuid
from datetime import datetime, timedelta

from flask import Flask, jsonify, render_template, request

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_FILE = os.path.join(BASE_DIR, "data", "reminders.json")
PRIORITIES = ("low", "medium", "high")

app = Flask(__name__)


def now():
    return datetime.now().astimezone()


def parse_iso(value):
    if not value:
        return None
    try:
        parsed = datetime.fromisoformat(value)
    except (TypeError, ValueError):
        return None
    return parsed if parsed.tzinfo else parsed.astimezone()


def load_items():
    if not os.path.exists(DATA_FILE):
        return None
    try:
        with open(DATA_FILE, encoding="utf-8") as f:
            data = json.load(f)
        if not isinstance(data, list):
            raise ValueError
        return data
    except (OSError, ValueError):
        # corrupt/invalid file: back it up, start fresh, keep the original data on disk
        try:
            os.replace(DATA_FILE, DATA_FILE + ".corrupt-" + now().isoformat(timespec="seconds").replace(":", "-"))
        except OSError:
            pass
        return None


def save_items(items):
    os.makedirs(os.path.dirname(DATA_FILE), exist_ok=True)
    tmp = DATA_FILE + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(items, f, indent=2)
    os.replace(tmp, DATA_FILE)


def ensure_data():
    items = load_items()
    if items is None:
        items = seed()
        save_items(items)
    return items


def seed():
    n = now()
    made = n.isoformat(timespec="seconds")

    def at(days, hour, minute):
        return (n + timedelta(days=days)).replace(hour=hour, minute=minute, second=0, microsecond=0).isoformat(timespec="seconds")

    def make(title, notes, category, priority, due, remind_at, completed=False, completed_at=None):
        return {
            "id": uuid.uuid4().hex,
            "title": title,
            "notes": notes,
            "category": category,
            "priority": priority,
            "due": due,
            "remindAt": remind_at,
            "completed": completed,
            "completedAt": completed_at,
            "createdAt": made,
            "updatedAt": made,
        }

    return [
        make("Pay electricity bill", "Bank app — auto-pay is off", "Bills", "high", at(0, 18, 0), at(0, 8, 30)),
        make("Gym session", "Leg day, don't skip again", "Health", "low", at(-1, 19, 0), at(-1, 18, 0)),
        make("Water the plants", "", "Home", "medium", None, None, completed=True, completed_at=made),
        make("Send report to Sam", "Attach the Q3 numbers", "Work", "medium", at(1, 12, 0), at(1, 9, 0)),
        make("Call grandma", "", "Personal", "low", None, at(2, 10, 0)),
    ]


def due_bucket(item):
    due = parse_iso(item.get("due"))
    if not due:
        return "none"
    today = now().date()
    if due.date() < today:
        return "overdue"
    if due.date() == today:
        return "today"
    return "upcoming"


def validate(data):
    errors = {}
    for field in ("due", "remindAt"):
        if data.get(field) is not None and parse_iso(data[field]) is None:
            errors[field] = "invalid ISO datetime"
    priority = data.get("priority")
    if priority is not None and priority not in PRIORITIES:
        errors["priority"] = "must be low, medium or high"
    return errors


@app.get("/")
def index():
    return render_template("index.html")


@app.get("/api/reminders")
def list_reminders():
    status = request.args.get("status", "all")
    category = request.args.get("category", "").strip().lower()
    q = request.args.get("q", "").strip().lower()
    due = request.args.get("due", "")
    result = []
    for item in ensure_data():
        if status == "open" and item["completed"]:
            continue
        if status == "completed" and not item["completed"]:
            continue
        if category and str(item.get("category") or "").lower() != category:
            continue
        if q and q not in (str(item.get("title", "")) + " " + str(item.get("notes", ""))).lower():
            continue
        if due in ("today", "overdue", "upcoming") and (item["completed"] or due_bucket(item) != due):
            continue
        result.append(item)
    return jsonify(result)


@app.post("/api/reminders")
def create_reminder():
    data = request.get_json(silent=True) or {}
    title = str(data.get("title") or "").strip()
    if not title:
        return jsonify(error="title is required"), 400
    errors = validate(data)
    if errors:
        return jsonify(error=errors), 400
    ts = now().isoformat(timespec="seconds")
    item = {
        "id": uuid.uuid4().hex,
        "title": title,
        "notes": str(data.get("notes") or "").strip(),
        "category": str(data.get("category") or "").strip(),
        "priority": data.get("priority") or "medium",
        "due": data.get("due"),
        "remindAt": data.get("remindAt"),
        "completed": False,
        "completedAt": None,
        "createdAt": ts,
        "updatedAt": ts,
    }
    items = ensure_data()
    items.append(item)
    save_items(items)
    return jsonify(item), 201


@app.patch("/api/reminders/<_id>")
def update_reminder(_id):
    items = ensure_data()
    item = next((i for i in items if i["id"] == _id), None)
    if item is None:
        return jsonify(error="not found"), 404
    data = request.get_json(silent=True) or {}
    errors = validate(data)
    if errors:
        return jsonify(error=errors), 400
    if "title" in data:
        title = str(data["title"] or "").strip()
        if not title:
            return jsonify(error={"title": "cannot be empty"}), 400
        item["title"] = title
    for field in ("notes", "category"):
        if field in data:
            item[field] = str(data[field] or "").strip()
    if data.get("priority"):
        item["priority"] = data["priority"]
    for field in ("due", "remindAt"):
        if field in data:
            item[field] = data[field]
    if "completed" in data:
        item["completed"] = bool(data["completed"])
        item["completedAt"] = now().isoformat(timespec="seconds") if item["completed"] else None
    item["updatedAt"] = now().isoformat(timespec="seconds")
    save_items(items)
    return jsonify(item)


@app.delete("/api/reminders/completed")
def delete_completed():
    items = ensure_data()
    kept = [i for i in items if not i["completed"]]
    deleted = len(items) - len(kept)
    save_items(kept)
    return jsonify(deleted=deleted)


@app.delete("/api/reminders/<_id>")
def delete_reminder(_id):
    items = ensure_data()
    kept = [i for i in items if i["id"] != _id]
    if len(kept) == len(items):
        return jsonify(error="not found"), 404
    save_items(kept)
    return "", 204


if __name__ == "__main__":
    app.run(debug=True)
