import { useMemo, useState } from 'react'
import './App.css'

type Filter = 'all' | 'active' | 'done'
type Priority = 'focus' | 'normal' | 'low'

type Todo = {
  id: string
  title: string
  done: boolean
  priority: Priority
  createdAt: number
}

const seedTodos: Todo[] = [
  {
    id: crypto.randomUUID(),
    title: 'Plan the big idea list',
    priority: 'focus',
    done: false,
    createdAt: Date.now() - 1000 * 60 * 60,
  },
  {
    id: crypto.randomUUID(),
    title: 'Refine UI palette and typography',
    priority: 'normal',
    done: true,
    createdAt: Date.now() - 1000 * 60 * 30,
  },
  {
    id: crypto.randomUUID(),
    title: 'Test mobile micro-interactions',
    priority: 'low',
    done: false,
    createdAt: Date.now() - 1000 * 60 * 10,
  },
]

const filterLabels: Record<Filter, string> = {
  all: 'All',
  active: 'Active',
  done: 'Completed',
}

const priorityLabels: Record<Priority, string> = {
  focus: 'Focus',
  normal: 'Standard',
  low: 'Later',
}

const priorityAccent: Record<Priority, string> = {
  focus: '#ff6b6b',
  normal: '#7c7eff',
  low: '#4cc9f0',
}

const createId = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2)

function App() {
  const [todos, setTodos] = useState<Todo[]>(seedTodos)
  const [filter, setFilter] = useState<Filter>('all')
  const [query, setQuery] = useState('')
  const [priority, setPriority] = useState<Priority>('normal')
  const [draft, setDraft] = useState('')

  const filtered = useMemo(() => {
    return todos
      .filter((todo) => {
        if (filter === 'active') return !todo.done
        if (filter === 'done') return todo.done
        return true
      })
      .filter((todo) => todo.title.toLowerCase().includes(query.trim().toLowerCase()))
      .sort((a, b) => a.done === b.done ? b.createdAt - a.createdAt : Number(a.done) - Number(b.done))
  }, [todos, filter, query])

  const completedCount = todos.filter((t) => t.done).length

  const handleAdd = () => {
    const title = draft.trim()
    if (!title) return
    setTodos((prev) => [
      {
        id: createId(),
        title,
        priority,
        done: false,
        createdAt: Date.now(),
      },
      ...prev,
    ])
    setDraft('')
  }

  const toggleTodo = (id: string) => {
    setTodos((prev) => prev.map((todo) => (todo.id === id ? { ...todo, done: !todo.done } : todo)))
  }

  const removeTodo = (id: string) => {
    setTodos((prev) => prev.filter((todo) => todo.id !== id))
  }

  const clearCompleted = () => {
    setTodos((prev) => prev.filter((todo) => !todo.done))
  }

  return (
    <div className="page-shell">
      <div className="halo" aria-hidden />
      <header className="hero">
        <div>
          <p className="eyebrow">Todo Studio</p>
          <h1>Shape your day with intent</h1>
          <p className="lede">
            Capture, prioritize, and close loops fast. Thoughtful motion, crisp typography, built for focus on any screen.
          </p>
        </div>
        <div className="stats">
          <div>
            <span className="stat-label">Total</span>
            <strong className="stat-value">{todos.length}</strong>
          </div>
          <div>
            <span className="stat-label">Completed</span>
            <strong className="stat-value">{completedCount}</strong>
          </div>
          <div>
            <span className="stat-label">Open</span>
            <strong className="stat-value">{todos.length - completedCount}</strong>
          </div>
        </div>
      </header>

      <section className="panel">
        <div className="panel-header">
          <div>
            <p className="eyebrow">Add task</p>
            <h2>Quick capture</h2>
          </div>
          <div className="filters" role="group" aria-label="Filter tasks">
            {(Object.keys(filterLabels) as Filter[]).map((key) => (
              <button
                key={key}
                className={`chip ${filter === key ? 'chip-active' : ''}`}
                onClick={() => setFilter(key)}
              >
                {filterLabels[key]}
              </button>
            ))}
          </div>
        </div>

        <div className="capture">
          <div className="field">
            <label htmlFor="task">Task</label>
            <div className="field-row">
              <input
                id="task"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Ship the new landing animations"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleAdd()
                }}
              />
              <div className="select">
                <select value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
                  {(Object.keys(priorityLabels) as Priority[]).map((level) => (
                    <option key={level} value={level}>
                      {priorityLabels[level]}
                    </option>
                  ))}
                </select>
              </div>
              <button className="primary" onClick={handleAdd} aria-label="Add task">
                Add
              </button>
            </div>
          </div>

          <div className="field compact">
            <label htmlFor="search">Search</label>
            <input
              id="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by keywords"
            />
          </div>
        </div>

        <div className="list">
          {filtered.length === 0 && (
            <div className="empty">
              <p>No tasks here yet. Create one above and keep momentum.</p>
            </div>
          )}

          {filtered.map((todo) => (
            <article key={todo.id} className={`todo ${todo.done ? 'todo-done' : ''}`}>
              <div className="todo-left">
                <button
                  className="check"
                  aria-label={todo.done ? 'Mark as incomplete' : 'Mark as done'}
                  onClick={() => toggleTodo(todo.id)}
                  style={{ borderColor: priorityAccent[todo.priority] }}
                >
                  {todo.done && <span className="checkmark" />}
                </button>
                <div>
                  <p className="todo-title">{todo.title}</p>
                  <p className="todo-meta">
                    <span className="pill" style={{ backgroundColor: priorityAccent[todo.priority] + '20', color: priorityAccent[todo.priority] }}>
                      {priorityLabels[todo.priority]}
                    </span>
                    <span className="muted">Added {new Date(todo.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                  </p>
                </div>
              </div>
              <div className="todo-actions">
                <button className="ghost" onClick={() => toggleTodo(todo.id)}>
                  {todo.done ? 'Reopen' : 'Complete'}
                </button>
                <button className="ghost danger" onClick={() => removeTodo(todo.id)}>
                  Remove
                </button>
              </div>
            </article>
          ))}
        </div>

        <footer className="panel-footer">
          <div className="hint">Swipe-friendly layout, made for thumbs. Filters remain sticky.</div>
          <div className="footer-actions">
            <button className="ghost" onClick={clearCompleted} disabled={completedCount === 0}>
              Clear completed
            </button>
          </div>
        </footer>
      </section>
    </div>
  )
}

export default App
