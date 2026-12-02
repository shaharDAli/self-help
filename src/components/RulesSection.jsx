import { useState } from 'react'
import { useData } from '../context/DataContext.jsx'
import { makeId } from '../data/storage'
import { nextRuleCode } from '../data/rules'
import { TrashIcon } from './Icons.jsx'

export default function RulesSection({ topic }) {
  const { updateTopic } = useData()
  const [text, setText] = useState('')
  const [error, setError] = useState('')

  function remove(ruleId) {
    updateTopic(topic.id, (t) => ({
      ...t,
      rules: t.rules.filter((r) => r.id !== ruleId),
    }))
  }

  function setRuleText(ruleId, value) {
    updateTopic(topic.id, (t) => ({
      ...t,
      rules: t.rules.map((r) => (r.id === ruleId ? { ...r, text: value } : r)),
    }))
  }

  function handleAdd(e) {
    e.preventDefault()
    const trimmed = text.trim()
    if (!trimmed) {
      setError('Enter a rule.')
      return
    }
    updateTopic(topic.id, (t) => ({
      ...t,
      rules: [...t.rules, { id: makeId(), code: nextRuleCode(t.rules), text: trimmed }],
    }))
    setText('')
    setError('')
  }

  return (
    <div>
      {topic.rules.length === 0 ? (
        <p className="empty">No rules yet. Finishing a task adds one automatically.</p>
      ) : (
        <>
          <p className="section-intro">
            Read these in a minute to recall what you did. Rewrite any draft in your own words.
          </p>
          <ol className="list">
            {topic.rules.map((rule) => {
              const task = topic.tasks.find((t) => t.id === rule.taskId)
              return (
                <li key={rule.id} className="card rule-row">
                  <code className="rule-code">{rule.code}</code>
                  <div className="rule-row-body">
                    <input
                      className="rule-input"
                      value={rule.text}
                      onChange={(e) => setRuleText(rule.id, e.target.value)}
                      aria-label={`Rule ${rule.code}`}
                    />
                    {task && (
                      <span className="rule-source">
                        from task {task.number}. {task.title}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label="Remove"
                    title={`Remove rule ${rule.code}`}
                    onClick={() => remove(rule.id)}
                  >
                    <TrashIcon />
                  </button>
                </li>
              )
            })}
          </ol>
        </>
      )}

      <form className="add-form" onSubmit={handleAdd} noValidate>
        <label className="field grow">
          New rule (one sentence)
          <input
            value={text}
            onChange={(e) => {
              setText(e.target.value)
              if (error) setError('')
            }}
            placeholder="A keyword and its value go on the same line."
            aria-invalid={error ? 'true' : undefined}
          />
        </label>
        <button type="submit" className="btn btn-primary">
          Add rule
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
