import React, { useEffect, useMemo, useState } from "react";
import {
  DndContext,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors
} from "@dnd-kit/core";
import {
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  LogOut,
  Moon,
  Pencil,
  Plus,
  Search,
  Sun,
  Trash2,
  X
} from "lucide-react";
import { apiRequest, clearAuth, getStoredAuth, saveAuth } from "./api";

const columns = [
  { key: "todo", title: "To Do" },
  { key: "in_progress", title: "In Progress" },
  { key: "done", title: "Done" }
];

const priorities = ["low", "medium", "high"];
const categories = ["personal", "study", "work", "shopping"];

const emptyForm = {
  title: "",
  description: "",
  status: "todo",
  priority: "medium",
  category: "personal",
  due_date: ""
};

function formatLabel(value) {
  return value.replace("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatDateTime(value) {
  if (!value) return "";
  const dateValue = /^\d+$/.test(String(value)) ? Number(value) : value;

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Ho_Chi_Minh"
  }).format(new Date(dateValue));
}

function parseDateOnly(value) {
  const [year, month, day] = value.slice(0, 10).split("-").map(Number);
  return new Date(year, month - 1, day);
}

function formatDateOnly(value) {
  return value ? value.slice(0, 10) : "";
}

function isOverdue(task) {
  if (!task.due_date || task.status === "done") return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return parseDateOnly(task.due_date) < today;
}

function AuthScreen({ onAuth }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function switchMode(nextMode) {
    setMode(nextMode);
    setForm({ name: "", email: "", password: "" });
    setError("");
    setLoading(false);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const payload =
        mode === "register"
          ? form
          : { email: form.email, password: form.password };
      const data = await apiRequest(`/auth/${mode}`, {
        method: "POST",
        body: JSON.stringify(payload)
      });
      saveAuth(data);
      onAuth(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 text-slate-950">
      <div className="mx-auto flex min-h-screen max-w-6xl items-center justify-center px-4 py-8">
        <section className="grid w-full overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl md:grid-cols-[1fr_440px]">
          <div className="hidden border-r border-slate-200 bg-slate-100 p-10 md:flex md:flex-col md:justify-between">
            <div className="flex items-center gap-2 text-cyan-700">
              <ClipboardList size={30} />
              <span className="text-2xl font-semibold">TaskBoard</span>
            </div>
            <div>
              <h1 className="max-w-md text-4xl font-semibold tracking-normal text-slate-950">
                Organize your day with a focused Kanban board.
              </h1>
              <p className="mt-4 max-w-md text-base leading-7 text-slate-600">
                Plan personal, study, work, and shopping tasks in a simple workspace built for everyday use.
              </p>
            </div>
            <div className="grid grid-cols-3 gap-3 text-sm">
              <div className="rounded-lg border border-slate-200 bg-white p-3">
                <p className="font-semibold">To Do</p>
                <p className="mt-1 text-slate-500">Plan</p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-3">
                <p className="font-semibold">Progress</p>
                <p className="mt-1 text-slate-500">Focus</p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-3">
                <p className="font-semibold">Done</p>
                <p className="mt-1 text-slate-500">Review</p>
              </div>
            </div>
          </div>
          <form key={mode} onSubmit={handleSubmit} className="space-y-5 p-6 sm:p-8" autoComplete="off">
            <div>
              <div className="flex items-center gap-2 text-cyan-600">
                <ClipboardList size={28} />
                <span className="text-2xl font-semibold">TaskBoard</span>
              </div>
              <h2 className="mt-8 text-2xl font-semibold">
                {mode === "login" ? "Welcome back" : "Create your account"}
              </h2>
            </div>

            {mode === "register" && (
              <label className="block text-sm font-medium">
                Name
                <input
                  autoComplete="off"
                  className="mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-2 outline-none ring-cyan-500 focus:ring-2"
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                />
              </label>
            )}

            <label className="block text-sm font-medium">
              Email
              <input
                type="email"
                autoComplete="off"
                className="mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-2 outline-none ring-cyan-500 focus:ring-2"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
              />
            </label>

            <label className="block text-sm font-medium">
              Password
              <input
                type="password"
                autoComplete="new-password"
                className="mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-2 outline-none ring-cyan-500 focus:ring-2"
                value={form.password}
                onChange={(event) => setForm({ ...form, password: event.target.value })}
              />
            </label>

            {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

            <button className="w-full rounded-md bg-cyan-400 px-4 py-2 font-semibold text-slate-950 hover:bg-cyan-300" disabled={loading}>
              {loading ? "Please wait..." : mode === "login" ? "Login" : "Register"}
            </button>

            <button
              type="button"
              className="w-full text-sm text-slate-600 hover:text-slate-950"
              onClick={() => switchMode(mode === "login" ? "register" : "login")}
            >
              {mode === "login" ? "Need an account? Register" : "Already have an account? Login"}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}

function TaskModal({ task, onClose, onSave }) {
  const [form, setForm] = useState(task || emptyForm);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 px-4">
      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSave(form);
        }}
        className="w-full max-w-xl rounded-lg bg-white p-5 shadow-xl dark:bg-slate-900"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">{task?.id ? "Edit task" : "Add task"}</h2>
          <button type="button" onClick={onClose} className="rounded-md p-2 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <div className="mt-5 grid gap-4">
          <label className="text-sm font-medium">
            Title
            <input
              required
              className="mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-2 outline-none ring-cyan-500 focus:ring-2 dark:border-slate-700 dark:bg-slate-950"
              value={form.title}
              onChange={(event) => update("title", event.target.value)}
            />
          </label>

          <label className="text-sm font-medium">
            Description
            <textarea
              rows="4"
              className="mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-2 outline-none ring-cyan-500 focus:ring-2 dark:border-slate-700 dark:bg-slate-950"
              value={form.description || ""}
              onChange={(event) => update("description", event.target.value)}
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <Select label="Status" value={form.status} options={columns.map((column) => column.key)} onChange={(value) => update("status", value)} allowAll={false} />
            <Select label="Priority" value={form.priority} options={priorities} onChange={(value) => update("priority", value)} allowAll={false} />
            <Select label="Category" value={form.category} options={categories} onChange={(value) => update("category", value)} allowAll={false} />
            <label className="text-sm font-medium">
              Due date
              <input
                type="date"
                className="mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-2 outline-none ring-cyan-500 focus:ring-2 dark:border-slate-700 dark:bg-slate-950"
                value={form.due_date ? form.due_date.slice(0, 10) : ""}
                onChange={(event) => update("due_date", event.target.value)}
              />
            </label>
          </div>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button type="button" onClick={onClose} className="rounded-md border border-slate-300 px-4 py-2 dark:border-slate-700">
            Cancel
          </button>
          <button className="rounded-md bg-cyan-600 px-4 py-2 font-medium text-white hover:bg-cyan-500">
            Save task
          </button>
        </div>
      </form>
    </div>
  );
}

function Select({ label, value, options, onChange, allowAll = true }) {
  return (
    <label className="text-sm font-medium">
      {label}
      <select
        className="mt-2 w-full rounded-md border border-slate-300 bg-white px-3 py-2 outline-none ring-cyan-500 focus:ring-2 dark:border-slate-700 dark:bg-slate-950"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {allowAll && <option value="">All</option>}
        {options.map((option) => (
          <option key={option} value={option}>
            {formatLabel(option)}
          </option>
        ))}
      </select>
    </label>
  );
}

function TaskCard({ task, onEdit, onDelete, onMove }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: String(task.id),
    data: { task }
  });
  const priorityClasses = {
    low: "bg-emerald-100 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-200",
    medium: "bg-amber-100 text-amber-700 dark:bg-amber-400/15 dark:text-amber-200",
    high: "bg-rose-100 text-rose-700 dark:bg-rose-400/15 dark:text-rose-200"
  };
  const dragStyle = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined;

  return (
    <article
      ref={setNodeRef}
      style={dragStyle}
      {...listeners}
      {...attributes}
      className={`cursor-grab rounded-lg border border-slate-200 bg-white p-4 shadow-sm transition active:cursor-grabbing dark:border-slate-800 dark:bg-slate-900 ${
        isDragging ? "z-40 opacity-70 shadow-lg" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="min-w-0 break-words text-base font-semibold">{task.title}</h3>
        <div className="flex shrink-0 gap-1">
          <button onPointerDown={(event) => event.stopPropagation()} onClick={() => onEdit(task)} className="rounded-md p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Edit task">
            <Pencil size={16} />
          </button>
          <button onPointerDown={(event) => event.stopPropagation()} onClick={() => onDelete(task.id)} className="rounded-md p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40" aria-label="Delete task">
            <Trash2 size={16} />
          </button>
        </div>
      </div>

      {task.description && <p className="mt-2 line-clamp-3 text-sm text-slate-600 dark:text-slate-300">{task.description}</p>}

      <div className="mt-4 flex flex-wrap gap-2 text-xs font-medium">
        <span className={`rounded-full px-2 py-1 ${priorityClasses[task.priority]}`}>{formatLabel(task.priority)}</span>
        <span className="rounded-full bg-slate-100 px-2 py-1 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          {formatLabel(task.category)}
        </span>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2 text-sm text-slate-500 dark:text-slate-400">
        <span className="flex items-center gap-1">
          <CalendarDays size={15} />
          {task.due_date ? formatDateOnly(task.due_date) : "No due date"}
        </span>
        <select
          onPointerDown={(event) => event.stopPropagation()}
          className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-950"
          value={task.status}
          onChange={(event) => onMove(task, event.target.value)}
        >
          {columns.map((column) => (
            <option key={column.key} value={column.key}>
              {column.title}
            </option>
          ))}
        </select>
      </div>
      {task.status === "done" && task.completed_at && (
        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
          Completed at: {formatDateTime(task.completed_at_ms || task.completed_at)}
        </p>
      )}
    </article>
  );
}

function KanbanColumn({ column, tasks, onEdit, onDelete, onMove }) {
  const { setNodeRef, isOver } = useDroppable({ id: column.key });

  return (
    <section
      ref={setNodeRef}
      className={`min-h-[420px] rounded-lg border p-3 transition ${
        isOver
          ? "border-cyan-400 bg-cyan-50 dark:border-cyan-500 dark:bg-cyan-950/30"
          : "border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/40"
      }`}
    >
      <div className="mb-3 flex items-center justify-between">
        <h2 className="font-semibold">{column.title}</h2>
        <span className="rounded-full bg-white px-2 py-1 text-xs text-slate-500 dark:bg-slate-800 dark:text-slate-300">{tasks.length}</span>
      </div>
      <div className="flex flex-col gap-3">
        {tasks.map((task) => (
          <TaskCard key={task.id} task={task} onEdit={onEdit} onDelete={onDelete} onMove={onMove} />
        ))}
        {!tasks.length && (
          <div className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:text-slate-400">
            Drop tasks here
          </div>
        )}
      </div>
    </section>
  );
}

function Board({ auth, onLogout }) {
  const [tasks, setTasks] = useState([]);
  const [allTasks, setAllTasks] = useState([]);
  const [filters, setFilters] = useState({ search: "", status: "", priority: "", category: "" });
  const [modalTask, setModalTask] = useState(null);
  const [isAdding, setIsAdding] = useState(false);
  const [dark, setDark] = useState(() => localStorage.getItem("taskboard_theme") === "dark");
  const [error, setError] = useState("");
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  const query = useMemo(() => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value) params.set(key, value);
    });
    return params.toString();
  }, [filters]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("taskboard_theme", dark ? "dark" : "light");
  }, [dark]);

  useEffect(() => {
    loadTasks();
    loadAllTasks();
  }, [query]);

  const sidebarStats = useMemo(() => {
    const total = allTasks.length;
    const completed = allTasks.filter((task) => task.status === "done").length;
    return {
      total,
      completed,
      inProgress: allTasks.filter((task) => task.status === "in_progress").length,
      overdue: allTasks.filter(isOverdue).length,
      percent: total ? Math.round((completed / total) * 100) : 0
    };
  }, [allTasks]);

  const upcomingTasks = useMemo(() => {
    return allTasks
      .filter((task) => task.status !== "done" && task.due_date)
      .sort((a, b) => parseDateOnly(a.due_date) - parseDateOnly(b.due_date))
      .slice(0, 3);
  }, [allTasks]);

  async function loadTasks() {
    try {
      setError("");
      const data = await apiRequest(`/tasks${query ? `?${query}` : ""}`, {}, auth.token);
      setTasks(data);
    } catch (err) {
      setError(err.message);
    }
  }

  async function loadAllTasks() {
    try {
      const data = await apiRequest("/tasks", {}, auth.token);
      setAllTasks(data);
    } catch (err) {
      setError(err.message);
    }
  }

  async function refreshTasks() {
    await Promise.all([loadTasks(), loadAllTasks()]);
  }

  async function saveTask(task) {
    try {
      const payload = {
        ...task,
        due_date: task.due_date || null
      };
      const isEdit = Boolean(task.id);
      await apiRequest(`/tasks${isEdit ? `/${task.id}` : ""}`, {
        method: isEdit ? "PUT" : "POST",
        body: JSON.stringify(payload)
      }, auth.token);
      setModalTask(null);
      setIsAdding(false);
      refreshTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  async function deleteTask(id) {
    if (!confirm("Delete this task?")) return;
    try {
      await apiRequest(`/tasks/${id}`, { method: "DELETE" }, auth.token);
      setTasks((currentTasks) => currentTasks.filter((task) => task.id !== id));
      setAllTasks((currentTasks) => currentTasks.filter((task) => task.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  async function moveTask(task, status) {
    if (task.status === status) return;
    await saveTask({ ...task, status });
  }

  function handleDragEnd(event) {
    const task = event.active.data.current?.task;
    const status = event.over?.id;

    if (!task || !status || task.status === status) return;
    moveTask(task, status);
  }

  function logout() {
    clearAuth();
    onLogout();
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-950 dark:bg-slate-950 dark:text-slate-100">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:flex">
        <div className="flex items-center gap-2 text-cyan-600 dark:text-cyan-300">
          <ClipboardList size={28} />
          <span className="text-2xl font-semibold">TaskBoard</span>
        </div>
        <nav className="mt-10 space-y-2">
          <div className="flex items-center gap-3 rounded-md bg-cyan-50 px-3 py-2 font-medium text-cyan-700 dark:bg-cyan-400/10 dark:text-cyan-200">
            <CheckCircle2 size={18} />
            Board
          </div>
        </nav>
        <div className="mt-6 flex-1 space-y-3 pr-1">
          <section className="rounded-lg bg-slate-100 p-3 dark:bg-slate-800">
            <h2 className="text-sm font-semibold">Quick Stats</h2>
            <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
              <div>
                <p className="text-slate-500 dark:text-slate-400">Total</p>
                <p className="font-semibold">{sidebarStats.total}</p>
              </div>
              <div>
                <p className="text-slate-500 dark:text-slate-400">Completed</p>
                <p className="font-semibold">{sidebarStats.completed}</p>
              </div>
              <div>
                <p className="text-slate-500 dark:text-slate-400">In progress</p>
                <p className="font-semibold">{sidebarStats.inProgress}</p>
              </div>
              <div>
                <p className="text-slate-500 dark:text-slate-400">Overdue</p>
                <p className="font-semibold">{sidebarStats.overdue}</p>
              </div>
            </div>
          </section>

          <section className="rounded-lg bg-slate-100 p-3 dark:bg-slate-800">
            <div className="flex items-center justify-between text-sm">
              <h2 className="font-semibold">Today's Progress</h2>
              <span className="font-semibold text-cyan-700 dark:text-cyan-300">{sidebarStats.percent}%</span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
              <div className="h-full rounded-full bg-cyan-500" style={{ width: `${sidebarStats.percent}%` }} />
            </div>
          </section>

          <section className="rounded-lg bg-slate-100 p-3 dark:bg-slate-800">
            <h2 className="text-sm font-semibold">Upcoming</h2>
            <div className="mt-3 max-h-56 space-y-2 overflow-y-auto pb-1 pr-1">
              {upcomingTasks.map((task) => (
                <div key={task.id} className="rounded-md bg-white p-2 text-sm dark:bg-slate-900">
                  <p className="truncate font-medium">{task.title}</p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{formatDateOnly(task.due_date)}</p>
                </div>
              ))}
              {!upcomingTasks.length && (
                <p className="text-sm text-slate-500 dark:text-slate-400">No upcoming deadlines</p>
              )}
            </div>
          </section>
        </div>

        <div className="mt-4 shrink-0 rounded-lg bg-slate-100 p-4 dark:bg-slate-800">
          <p className="text-sm font-semibold">{auth.user.name}</p>
          <p className="mt-1 truncate text-sm text-slate-500 dark:text-slate-400">{auth.user.email}</p>
        </div>
      </aside>

      <main className="lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 px-4 py-4 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90 sm:px-6">
          <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
            <div>
              <h1 className="text-2xl font-semibold">My Tasks</h1>
              <p className="text-sm text-slate-500 dark:text-slate-400">{tasks.length} tasks in your current view</p>
            </div>
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <div className="relative min-w-0 md:w-72">
                <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
                <input
                  className="w-full rounded-md border border-slate-300 bg-white py-2 pl-10 pr-3 outline-none ring-cyan-500 focus:ring-2 dark:border-slate-700 dark:bg-slate-900"
                  placeholder="Search by title"
                  value={filters.search}
                  onChange={(event) => setFilters({ ...filters, search: event.target.value })}
                />
              </div>
              <button onClick={() => setDark(!dark)} className="inline-flex items-center justify-center rounded-md border border-slate-300 p-2 dark:border-slate-700" aria-label="Toggle dark mode">
                {dark ? <Sun size={20} /> : <Moon size={20} />}
              </button>
              <button onClick={() => setIsAdding(true)} className="inline-flex items-center justify-center gap-2 rounded-md bg-cyan-600 px-4 py-2 font-medium text-white hover:bg-cyan-500">
                <Plus size={18} />
                Add task
              </button>
              <button onClick={logout} className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 px-4 py-2 dark:border-slate-700">
                <LogOut size={18} />
                Logout
              </button>
            </div>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <Select label="Status" value={filters.status} options={columns.map((column) => column.key)} onChange={(value) => setFilters({ ...filters, status: value })} />
            <Select label="Priority" value={filters.priority} options={priorities} onChange={(value) => setFilters({ ...filters, priority: value })} />
            <Select label="Category" value={filters.category} options={categories} onChange={(value) => setFilters({ ...filters, category: value })} />
          </div>
        </header>

        <section className="p-4 sm:p-6">
          {error && <p className="mb-4 rounded-md bg-rose-100 px-3 py-2 text-sm text-rose-700 dark:bg-rose-400/15 dark:text-rose-200">{error}</p>}

          <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
            <div className="grid gap-4 xl:grid-cols-3">
              {columns.map((column) => (
                <KanbanColumn
                  key={column.key}
                  column={column}
                  tasks={tasks.filter((task) => task.status === column.key)}
                  onEdit={setModalTask}
                  onDelete={deleteTask}
                  onMove={moveTask}
                />
              ))}
            </div>
          </DndContext>
        </section>
      </main>

      {(isAdding || modalTask) && (
        <TaskModal task={modalTask || emptyForm} onClose={() => { setIsAdding(false); setModalTask(null); }} onSave={saveTask} />
      )}
    </div>
  );
}

export default function App() {
  const [auth, setAuth] = useState(getStoredAuth());

  if (!auth.token || !auth.user) {
    return <AuthScreen onAuth={setAuth} />;
  }

  return <Board auth={auth} onLogout={() => setAuth({ token: null, user: null })} />;
}
