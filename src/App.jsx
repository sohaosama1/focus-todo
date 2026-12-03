import { useEffect, useMemo, useState } from "react";

const FILTERS = ["All", "Active", "Done"];
const PRIORITIES = ["low", "medium", "high"];
const KEY = "focus-todo:v1";

function load() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) ?? [];
  } catch {
    return [];
  }
}

function Ring({ percent }) {
  const r = 54;
  const c = 2 * Math.PI * r;
  return (
    <div className="ring" role="img" aria-label={`${percent}% of tasks done`}>
      <svg viewBox="0 0 128 128">
        <circle className="ring-bg" cx="64" cy="64" r={r} />
        <circle
          className="ring-fg"
          cx="64"
          cy="64"
          r={r}
          strokeDasharray={c}
          strokeDashoffset={c - (c * percent) / 100}
        />
      </svg>
      <strong>{percent}%</strong>
    </div>
  );
}

export default function App() {
  const [tasks, setTasks] = useState(load);
  const [text, setText] = useState("");
  const [priority, setPriority] = useState("medium");
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(tasks));
  }, [tasks]);

  const done = tasks.filter((t) => t.done).length;
  const percent = tasks.length ? Math.round((done / tasks.length) * 100) : 0;

  const visible = useMemo(
    () =>
      tasks.filter((t) =>
        filter === "All" ? true : filter === "Done" ? t.done : !t.done
      ),
    [tasks, filter]
  );

  const add = (e) => {
    e.preventDefault();
    const title = text.trim();
    if (!title) return;
    setTasks([{ id: Date.now(), title, priority, done: false }, ...tasks]);
    setText("");
  };

  const toggle = (id) =>
    setTasks(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  const remove = (id) => setTasks(tasks.filter((t) => t.id !== id));

  return (
    <main className="app">
      <header className="top">
        <div>
          <h1>Focus</h1>
          <p>
            {tasks.length === 0
              ? "Nothing here yet. Add your first task."
              : `${done} of ${tasks.length} tasks done`}
          </p>
        </div>
        <Ring percent={percent} />
      </header>

      <form className="add" onSubmit={add}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="What do you need to do?"
          aria-label="New task"
        />
        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          aria-label="Priority"
        >
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <button type="submit">Add task</button>
      </form>

      <nav className="filters" aria-label="Filter tasks">
        {FILTERS.map((f) => (
          <button
            key={f}
            className={f === filter ? "on" : ""}
            onClick={() => setFilter(f)}
          >
            {f}
          </button>
        ))}
        {done > 0 && (
          <button
            className="clear"
            onClick={() => setTasks(tasks.filter((t) => !t.done))}
          >
            Clear completed
          </button>
        )}
      </nav>

      <ul className="list">
        {visible.map((t) => (
          <li key={t.id} className={`${t.done ? "done" : ""} p-${t.priority}`}>
            <label>
              <input
                type="checkbox"
                checked={t.done}
                onChange={() => toggle(t.id)}
              />
              <span className="box" aria-hidden="true" />
              <span className="title">{t.title}</span>
            </label>
            <span className="tag">{t.priority}</span>
            <button
              className="del"
              onClick={() => remove(t.id)}
              aria-label={`Delete ${t.title}`}
            >
              ×
            </button>
          </li>
        ))}
        {visible.length === 0 && tasks.length > 0 && (
          <li className="empty">No {filter.toLowerCase()} tasks.</li>
        )}
      </ul>
    </main>
  );
}
