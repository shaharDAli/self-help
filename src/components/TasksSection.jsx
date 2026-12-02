import { useState } from 'react'
import { useData } from '../context/DataContext.jsx'
import { makeId } from '../data/storage'
import { makeRuleForTask } from '../data/rules'
import { ChevronIcon, TrashIcon } from './Icons.jsx'

export default function TasksSection({ topic }) {
  const { updateTopic } = useData()
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')
  const [expandedNotes, setExpandedNotes] = useState(
    () => new Set(topic.tasks.filter((t) => t.notes).map((t) => t.id)),
  )

  function toggleNotes(taskId, open) {
    setExpandedNotes((prev) => {
      const next = new Set(prev)
      if (open) next.add(taskId)
      else next.delete(taskId)
      return next
    })
  }

  function toggle(taskId) {
    updateTopic(topic.id, (t) => {
      const task = t.tasks.find((x) => x.id === taskId)
      const finishing = !task.done
      const hasRule = t.rules.some((r) => r.taskId === taskId)
      return {
        ...t,
        tasks: t.tasks.map((x) => (x.id === taskId ? { ...x, done: finishing } : x)),
        rules: finishing && !hasRule ? [...t.rules, makeRuleForTask(task, t.rules)] : t.rules,
      }
    })
  }

  function setRuleText(ruleId, text) {
    updateTopic(topic.id, (t) => ({
      ...t,
      rules: t.rules.map((r) => (r.id === ruleId ? { ...r, text } : r)),
    }))
  }

  function setNotes(taskId, notes) {
    updateTopic(topic.id, (t) => ({
      ...t,
      tasks: t.tasks.map((task) => (task.id === taskId ? { ...task, notes } : task)),
    }))
  }

  function remove(taskId) {
    updateTopic(topic.id, (t) => ({
      ...t,
      tasks: t.tasks.filter((task) => task.id !== taskId),
    }))
  }

  function handleAdd(e) {
    e.preventDefault()
    const trimmedTitle = title.trim()
    if (!trimmedTitle) {
      setError('Enter a task title.')
      return
    }
    const nextNumber = topic.tasks.length
      ? Math.max(...topic.tasks.map((t) => t.number)) + 1
      : 1
    updateTopic(topic.id, (t) => ({
      ...t,
      tasks: [
        ...t.tasks,
        {
          id: makeId(),
          number: nextNumber,
          title: trimmedTitle,
          description: description.trim(),
          done: false,
          notes: '',
        },
      ],
    }))
    setTitle('')
    setDescription('')
    setError('')
  }

  const sorted = topic.tasks.slice().sort((a, b) => a.number - b.number)
  const nextId = sorted.find((t) => !t.done)?.id

  return (
    <div>
      {sorted.length === 0 ? (
        <p className="empty">No tasks yet.</p>
      ) : (
        <ol className="list">
          {sorted.map((task) => {
            const rule = topic.rules.find((r) => r.taskId === task.id)
            const isNext = task.id === nextId
            return (
              <li key={task.id} className={`card task-row${isNext ? ' next' : ''}`}>
                <label className="task-check">
                  <input
                    type="checkbox"
                    checked={task.done}
                    onChange={() => toggle(task.id)}
                    aria-label={`Mark task ${task.number} done`}
                  />
                </label>

                <div className="task-body">
                  <div className="task-title-row">
                    <span className={`task-title${task.done ? ' done' : ''}`}>
                      {task.number}. {task.title}
                    </span>
                    {isNext && <span className="badge">Up next</span>}
                  </div>
                  {task.description && <p className="task-desc">{task.description}</p>}

                  {task.done && rule && (
                    <label className="task-rule">
                      <code className="rule-code">{rule.code}</code>
                      <input
                        value={rule.text}
                        onChange={(e) => setRuleText(rule.id, e.target.value)}
                        placeholder="The rule you learned, in one sentence"
                        aria-label={`Rule learned from task ${task.number}`}
                      />
                    </label>
                  )}

                  <details
                    className="notes"
                    open={expandedNotes.has(task.id)}
                    onToggle={(e) => toggleNotes(task.id, e.target.open)}
                  >
                    <summary>
                      <ChevronIcon size={14} className="chevron" />
                      Notes{task.notes ? '' : ' (none yet)'}
                    </summary>
                    <textarea
                      placeholder="Notes (what you tried, link to the chat with your AI assistant, anything worth remembering)"
                      aria-label={`Notes for task ${task.number}`}
                      value={task.notes}
                      onChange={(e) => setNotes(task.id, e.target.value)}
                    />
                  </details>
                </div>

                <button
                  type="button"
                  className="icon-btn"
                  aria-label="Remove"
                  title={`Remove task ${task.number}`}
                  onClick={() => remove(task.id)}
                >
                  <TrashIcon />
                </button>
              </li>
            )
          })}
        </ol>
      )}

      <form className="add-form" onSubmit={handleAdd} noValidate>
        <label className="field">
          New task title
          <input
            value={title}
            onChange={(e) => {
              setTitle(e.target.value)
              if (error) setError('')
            }}
            placeholder="e.g. Parallel stages"
            aria-invalid={error ? 'true' : undefined}
          />
        </label>
        <label className="field grow">
          Description
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="one line describing the task"
          />
        </label>
        <button type="submit" className="btn btn-primary">
          Add task
        </button>
      </form>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
