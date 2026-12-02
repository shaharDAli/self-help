import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useData } from '../context/DataContext.jsx'

export default function TaskboardHeader() {
  const { topics } = useData()
  const [open, setOpen] = useState(false)

  const totalTasks = topics.reduce((sum, t) => sum + t.tasks.length, 0)
  const doneTasks = topics.reduce((sum, t) => sum + t.tasks.filter((x) => x.done).length, 0)

  return (
    <div className="taskboard">
      <button
        type="button"
        className="btn btn-sm"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        Taskboard &middot; {doneTasks}/{totalTasks}
      </button>

      {open && (
        <div className="taskboard-panel">
          {topics.length === 0 && <p className="empty">No topics yet.</p>}
          {topics.map((topic) => {
            const total = topic.tasks.length
            const done = topic.tasks.filter((t) => t.done).length
            const pct = total ? Math.round((done / total) * 100) : 0
            return (
              <Link
                key={topic.id}
                to={`/topics/${topic.id}`}
                className="taskboard-row"
                onClick={() => setOpen(false)}
              >
                <span className="taskboard-row-name">{topic.name}</span>
                <span className="progress-bar">
                  <span className="progress-fill" style={{ width: `${pct}%` }} />
                </span>
                <span className="taskboard-row-count">
                  {done}/{total}
                </span>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
