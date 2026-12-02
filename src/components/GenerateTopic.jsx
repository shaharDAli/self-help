import { useId, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useData } from '../context/DataContext.jsx'
import { buildLadderPrompt, parseLadderResponse } from '../data/prompt'
import { CheckIcon, CopyIcon, PlusIcon } from './Icons.jsx'

export default function GenerateTopic() {
  const { addTopicFromImport } = useData()
  const navigate = useNavigate()
  const promptId = useId()
  const triggerDescId = useId()

  const [open, setOpen] = useState(false)
  const [topicName, setTopicName] = useState('')
  const [reply, setReply] = useState('')
  const [copied, setCopied] = useState(false)
  const [error, setError] = useState('')

  const prompt = buildLadderPrompt(topicName)

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(prompt)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setError('Could not copy automatically — select the text above and copy it manually.')
    }
  }

  function handleImport(e) {
    e.preventDefault()
    setError('')
    try {
      const { name, tasks } = parseLadderResponse(reply)
      const id = addTopicFromImport({ name, tasks })
      setReply('')
      setTopicName('')
      setOpen(false)
      navigate(`/topics/${id}`)
    } catch (err) {
      setError(err.message)
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        className="topic-card generate-trigger"
        aria-label="Generate a topic with AI"
        aria-describedby={triggerDescId}
        onClick={() => setOpen(true)}
      >
        <span className="generate-trigger-icon">
          <PlusIcon />
        </span>
        <span className="generate-trigger-title">Generate a topic with AI</span>
        <span className="generate-trigger-sub" id={triggerDescId}>
          Build a full ladder for any subject in three steps.
        </span>
      </button>
    )
  }

  return (
    <section className="generate-panel" aria-labelledby={`${promptId}-title`}>
      <div className="generate-head">
        <div>
          <h2 id={`${promptId}-title`}>Generate a topic with AI</h2>
          <p>Copy a prompt, run it in any chatbot, paste the reply back. Nothing is sent from this app.</p>
        </div>
        <button type="button" className="btn btn-sm" onClick={() => setOpen(false)}>
          Close
        </button>
      </div>

      <ol className="steps">
        <li className="step">
          <span className="step-num current">1</span>
          <div className="step-body">
            <h3>Name the topic and copy the prompt</h3>
            <p>The prompt fills in your topic as you type.</p>
            <label className="field">
              Topic
              <input
                value={topicName}
                onChange={(e) => setTopicName(e.target.value)}
                placeholder="e.g. Docker"
              />
            </label>
            <div className="prompt-box">
              <div className="prompt-box-head">
                <label htmlFor={promptId}>Prompt to copy</label>
                <button type="button" className="btn btn-sm" onClick={handleCopy}>
                  {copied ? <CheckIcon size={16} /> : <CopyIcon size={16} />}
                  {copied ? 'Copied!' : 'Copy prompt'}
                </button>
              </div>
              <textarea id={promptId} readOnly value={prompt} />
            </div>
          </div>
        </li>

        <li className="step">
          <span className="step-num">2</span>
          <div className="step-body">
            <h3>Send it to the chatbot of your choice</h3>
            <p>Paste the prompt into any AI chat and send it. It replies with your ladder as JSON.</p>
          </div>
        </li>

        <li className="step">
          <span className="step-num">3</span>
          <form className="step-body" onSubmit={handleImport}>
            <h3>Paste the reply to build the ladder</h3>
            <p>Code fences or extra text around the JSON are fine.</p>
            <label className="field wide">
              Chatbot's reply (paste the JSON here)
              <textarea
                className="mono-input"
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                rows={6}
                placeholder='{ "topic": "...", "tasks": [...] }'
              />
            </label>
            {error && (
              <p className="error" role="alert">
                {error}
              </p>
            )}
            <div className="step-actions">
              <button type="submit" className="btn btn-primary">
                Create topic from reply
              </button>
            </div>
          </form>
        </li>
      </ol>
    </section>
  )
}
