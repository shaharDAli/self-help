import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DataProvider } from '../context/DataContext.jsx'
import GenerateTopic from './GenerateTopic.jsx'

function renderGenerateTopic() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <DataProvider>
        <Routes>
          <Route path="/" element={<GenerateTopic />} />
          <Route path="/topics/:topicId" element={<div>Topic page stub</div>} />
        </Routes>
      </DataProvider>
    </MemoryRouter>,
  )
}

const validReply = JSON.stringify({
  topic: 'Docker',
  tasks: [{ number: 1, title: 'Hello container', description: 'run your first container' }],
})

beforeEach(() => {
  localStorage.clear()
  Object.defineProperty(navigator, 'clipboard', {
    value: { writeText: vi.fn().mockResolvedValue(undefined) },
    configurable: true,
  })
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
})

describe('GenerateTopic', () => {
  it('is collapsed by default, showing only the trigger button', () => {
    renderGenerateTopic()
    expect(screen.getByRole('button', { name: 'Generate a topic with AI' })).toBeInTheDocument()
    expect(screen.queryByLabelText('Topic')).not.toBeInTheDocument()
  })

  it('opens the panel when the trigger is clicked, and closes on Close', () => {
    renderGenerateTopic()
    fireEvent.click(screen.getByRole('button', { name: 'Generate a topic with AI' }))
    expect(screen.getByLabelText('Topic')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(screen.queryByLabelText('Topic')).not.toBeInTheDocument()
  })

  it('reflects the typed topic name in the generated prompt', () => {
    renderGenerateTopic()
    fireEvent.click(screen.getByRole('button', { name: 'Generate a topic with AI' }))
    fireEvent.change(screen.getByLabelText('Topic'), { target: { value: 'Docker' } })
    expect(screen.getByLabelText('Prompt to copy').value).toContain('learning Docker using')
  })

  it('copies the prompt to the clipboard and shows temporary confirmation', async () => {
    vi.useFakeTimers()
    renderGenerateTopic()
    fireEvent.click(screen.getByRole('button', { name: 'Generate a topic with AI' }))

    fireEvent.click(screen.getByRole('button', { name: 'Copy prompt' }))
    await act(async () => {
      await vi.advanceTimersByTimeAsync(0)
    })
    expect(navigator.clipboard.writeText).toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Copied!' })).toBeInTheDocument()

    await act(async () => {
      await vi.advanceTimersByTimeAsync(2000)
    })
    expect(screen.getByRole('button', { name: 'Copy prompt' })).toBeInTheDocument()
  })

  it('shows an error message when copying to the clipboard fails', async () => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: vi.fn().mockRejectedValue(new Error('denied')) },
      configurable: true,
    })
    renderGenerateTopic()
    fireEvent.click(screen.getByRole('button', { name: 'Generate a topic with AI' }))
    fireEvent.click(screen.getByRole('button', { name: 'Copy prompt' }))

    await waitFor(() =>
      expect(screen.getByText(/Could not copy automatically/)).toBeInTheDocument(),
    )
  })

  it('creates a topic from a valid pasted reply and navigates to it', async () => {
    renderGenerateTopic()
    fireEvent.click(screen.getByRole('button', { name: 'Generate a topic with AI' }))
    fireEvent.change(screen.getByLabelText(/Chatbot's reply/), { target: { value: validReply } })
    fireEvent.click(screen.getByRole('button', { name: 'Create topic from reply' }))

    await waitFor(() => expect(screen.getByText('Topic page stub')).toBeInTheDocument())
  })

  it('shows an error and stays open when the pasted reply is invalid', async () => {
    renderGenerateTopic()
    fireEvent.click(screen.getByRole('button', { name: 'Generate a topic with AI' }))
    fireEvent.change(screen.getByLabelText(/Chatbot's reply/), {
      target: { value: 'not json at all' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Create topic from reply' }))

    await waitFor(() => expect(screen.getByText(/doesn't look like JSON/)).toBeInTheDocument())
    expect(screen.getByLabelText('Topic')).toBeInTheDocument()
    expect(screen.queryByText('Topic page stub')).not.toBeInTheDocument()
  })
})
