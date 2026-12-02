import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useData } from '../context/DataContext.jsx'
import GenerateTopic from '../components/GenerateTopic.jsx'

function TopicCard({ topic }) {
  const total = topic.tasks.length
  const done = topic.tasks.filter((t) => t.done).length
  const pct = total ? Math.round((done / total) * 100) : 0
  const next = topic.tasks
    .slice()
    .sort((a, b) => a.number - b.number)
    .find((t) => !t.done)

  return (
    <Link to={`/topics/${topic.id}`} className="topic-card">
      <div className="topic-card-head">
        <h2>{topic.name}</h2>
        <span className="topic-pct">{pct}%</span>
      </div>
      <span className="progress-bar">
        <span className="progress-fill" style={{ width: `${pct}%` }} />
      </span>
      <div className="topic-stats">
        <span>
          <strong>{done}</strong> of {total} tasks
        </span>
        <span>
          <strong>{topic.rules.length}</strong> rules
        </span>
      </div>
      <p className="topic-next">
        {next ? (
          <>
            Up next{' '}
            <span>
              {next.number}. {next.title}
            </span>
          </>
        ) : total ? (
          'All tasks done'
        ) : (
          'No tasks yet'
        )}
      </p>
    </Link>
  )
}

export default function TopicsPage() {
  const { topics, addTopic } = useData()
  const [name, setName] = useState('')
  const [error, setError] = useState('')

  function handleAdd(e) {
    e.preventDefault()
    const trimmed = name.trim()
    if (!trimmed) {
      setError('Enter a topic name.')
      return
    }
    addTopic(trimmed)
    setName('')
    setError('')
  }

  return (
    <div>
      <div className="page-head">
        <div className="page-title">
          <h1>Topics</h1>
          <p className="lead">
            Each topic is a ladder of tasks. Finish a task and its rule is saved for review.
          </p>
        </div>
        <form className="inline-add" onSubmit={handleAdd} noValidate>
          <label className="field">
            New topic
            <input
              value={name}
              onChange={(e) => {
                setName(e.target.value)
                if (error) setError('')
              }}
              placeholder="e.g. Docker"
              aria-invalid={error ? 'true' : undefined}
            />
          </label>
          <button type="submit" className="btn">
            Add topic
          </button>
        </form>
      </div>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}

      {topics.length === 0 && (
        <p className="empty topics-empty">No topics yet. Add your first one below.</p>
      )}

      <div className="topic-grid">
        {topics.map((topic) => (
          <TopicCard key={topic.id} topic={topic} />
        ))}
        <GenerateTopic />
      </div>
    </div>
  )
}
