import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DataProvider } from '../context/DataContext.jsx'
import TopicPage from './TopicPage.jsx'

const STORAGE_KEY = 'self-help-data-v2'

function renderTopicPage(topics, initialPath) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(topics))
  return render(
    <MemoryRouter initialEntries={[initialPath]}>
      <DataProvider>
        <Routes>
          <Route path="/" element={<div>Topics page stub</div>} />
          <Route path="/topics/:topicId" element={<TopicPage />} />
        </Routes>
      </DataProvider>
    </MemoryRouter>,
  )
}

const topic = {
  id: 't1',
  name: 'Jenkins',
  slug: 't1',
  tasks: [],
  rules: [{ id: 'r1', code: 'R1', text: 'an existing rule' }],
}

afterEach(() => {
  localStorage.clear()
  vi.restoreAllMocks()
})

describe('TopicPage', () => {
  it('redirects to the topics list when the topic id does not exist', () => {
    renderTopicPage([topic], '/topics/does-not-exist')
    expect(screen.getByText('Topics page stub')).toBeInTheDocument()
  })

  it('renders the topic name and a link back to the topics list', () => {
    renderTopicPage([topic], '/topics/t1')
    expect(screen.getByRole('heading', { name: 'Jenkins' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /All topics/ })).toHaveAttribute('href', '/')
  })

  it('shows a done/total and rule-count summary line', () => {
    renderTopicPage([topic], '/topics/t1')
    expect(screen.getByText('0 of 0 tasks done · 1 rules')).toBeInTheDocument()
  })

  it('defaults to the Tasks tab', () => {
    renderTopicPage([topic], '/topics/t1')
    expect(screen.getByRole('button', { name: /^Tasks/ })).toHaveClass('active')
    expect(screen.getByRole('button', { name: /^Rules/ })).not.toHaveClass('active')
    expect(screen.getByText('No tasks yet.')).toBeInTheDocument()
  })

  it('shows task and rule counts as badges on the tabs', () => {
    renderTopicPage([topic], '/topics/t1')
    expect(screen.getByRole('button', { name: /^Tasks/ })).toHaveTextContent('Tasks0')
    expect(screen.getByRole('button', { name: /^Rules/ })).toHaveTextContent('Rules1')
  })

  it('switches to the Rules tab and shows rule content instead of tasks', () => {
    renderTopicPage([topic], '/topics/t1')
    fireEvent.click(screen.getByRole('button', { name: /^Rules/ }))

    expect(screen.getByRole('button', { name: /^Rules/ })).toHaveClass('active')
    expect(screen.getByDisplayValue('an existing rule')).toBeInTheDocument()
    expect(screen.queryByText('No tasks yet.')).not.toBeInTheDocument()
  })

  it('keeps the topic when deletion is not confirmed', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false)
    renderTopicPage([topic], '/topics/t1')
    fireEvent.click(screen.getByRole('button', { name: 'Delete topic' }))
    expect(screen.getByRole('heading', { name: 'Jenkins' })).toBeInTheDocument()
  })

  it('removes the topic and returns to the topics list when deletion is confirmed', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    renderTopicPage([topic], '/topics/t1')
    fireEvent.click(screen.getByRole('button', { name: 'Delete topic' }))
    expect(screen.getByText('Topics page stub')).toBeInTheDocument()
  })

  it('asks for confirmation naming the topic before deleting', () => {
    const confirmSpy = vi.spyOn(window, 'confirm').mockReturnValue(false)
    renderTopicPage([topic], '/topics/t1')
    fireEvent.click(screen.getByRole('button', { name: 'Delete topic' }))
    expect(confirmSpy).toHaveBeenCalledWith('Delete topic "Jenkins"? This removes all its data.')
  })
})
