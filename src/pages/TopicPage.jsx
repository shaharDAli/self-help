import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { useData } from '../context/DataContext.jsx'
import TasksSection from '../components/TasksSection.jsx'
import RulesSection from '../components/RulesSection.jsx'
import { BackIcon } from '../components/Icons.jsx'

export default function TopicPage() {
  const { topicId } = useParams()
  const { topics, removeTopic } = useData()
  const [tab, setTab] = useState('tasks')

  const topic = topics.find((t) => t.id === topicId)
  if (!topic) return <Navigate to="/" replace />

  const total = topic.tasks.length
  const done = topic.tasks.filter((t) => t.done).length
  const pct = total ? Math.round((done / total) * 100) : 0

  const tabs = [
    { key: 'tasks', label: 'Tasks', count: total },
    { key: 'rules', label: 'Rules', count: topic.rules.length },
  ]

  function handleRemoveTopic() {
    if (!confirm(`Delete topic "${topic.name}"? This removes all its data.`)) return
    removeTopic(topic.id)
  }

  return (
    <div>
      <Link to="/" className="back-link">
        <BackIcon size={16} />
        All topics
      </Link>

      <div className="page-head">
        <div className="page-title">
          <h1>{topic.name}</h1>
          <p className="lead">
            {done} of {total} tasks done · {topic.rules.length} rules
          </p>
        </div>
        <button type="button" className="btn btn-danger" onClick={handleRemoveTopic}>
          Delete topic
        </button>
      </div>

      <span className="progress-bar topic-progress">
        <span className="progress-fill" style={{ width: `${pct}%` }} />
      </span>

      <div className="tabs">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            className={`tab${tab === t.key ? ' active' : ''}`}
            aria-pressed={tab === t.key}
            onClick={() => setTab(t.key)}
          >
            {t.label}
            <span className="count" aria-hidden="true">
              {t.count}
            </span>
          </button>
        ))}
      </div>

      <div className="tab-panel">
        {tab === 'tasks' && <TasksSection topic={topic} />}
        {tab === 'rules' && <RulesSection topic={topic} />}
      </div>
    </div>
  )
}
