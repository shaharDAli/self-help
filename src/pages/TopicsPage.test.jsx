import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it } from 'vitest'
import { DataProvider } from '../context/DataContext.jsx'
import TopicsPage from './TopicsPage.jsx'

const STORAGE_KEY = 'self-help-data-v2'

function renderTopicsPage(topics) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(topics))
  return render(
    <MemoryRouter initialEntries={['/']}>
      <DataProvider>
        <Routes>
          <Route path="/" element={<TopicsPage />} />
          <Route path="/topics/:topicId" element={<div>Topic detail stub</div>} />
        </Routes>
      </DataProvider>
    </MemoryRouter>,
  )
}

function topicCardFor(name) {
  return screen.getByText(name).closest('.topic-card')
}

afterEach(() => {
  localStorage.clear()
})

describe('TopicsPage', () => {
  it('shows an empty state when there are no topics', () => {
    renderTopicsPage([])
    expect(screen.getByText('No topics yet. Add your first one below.')).toBeInTheDocument()
  })

  it('does not show the empty state once a topic exists', () => {
    renderTopicsPage([{ id: 't1', name: 'Jenkins', slug: 't1', tasks: [], rules: [] }])
    expect(screen.queryByText('No topics yet. Add your first one below.')).not.toBeInTheDocument()
  })

  it('shows completion percentage and task/rule stats for a topic', () => {
    renderTopicsPage([
      {
        id: 't1',
        name: 'Jenkins',
        slug: 't1',
        tasks: [
          { id: 'a', number: 1, title: 'A', description: '', done: true, notes: '' },
          { id: 'b', number: 2, title: 'B', description: '', done: false, notes: '' },
        ],
        rules: [{ id: 'r1', code: 'R1', text: 'rule' }],
      },
    ])
    const card = topicCardFor('Jenkins')
    expect(card).toHaveTextContent('50%')
    expect(card).toHaveTextContent('1 of 2 tasks')
    expect(card).toHaveTextContent('1 rules')
    expect(card).toHaveTextContent('Up next 2. B')
  })

  it('shows "All tasks done" when every task in a topic is complete', () => {
    renderTopicsPage([
      {
        id: 't1',
        name: 'Jenkins',
        slug: 't1',
        tasks: [{ id: 'a', number: 1, title: 'A', description: '', done: true, notes: '' }],
        rules: [],
      },
    ])
    expect(topicCardFor('Jenkins')).toHaveTextContent('All tasks done')
  })

  it('shows "No tasks yet" and 0% for a topic with no tasks', () => {
    renderTopicsPage([{ id: 't1', name: 'Jenkins', slug: 't1', tasks: [], rules: [] }])
    expect(topicCardFor('Jenkins')).toHaveTextContent('No tasks yet')
    expect(topicCardFor('Jenkins')).toHaveTextContent('0%')
  })

  it('navigates to the topic page when a topic card is clicked', () => {
    renderTopicsPage([{ id: 't1', name: 'Jenkins', slug: 't1', tasks: [], rules: [] }])
    fireEvent.click(screen.getByText('Jenkins'))
    expect(screen.getByText('Topic detail stub')).toBeInTheDocument()
  })

  it('adds a new topic through the form and clears the input', () => {
    renderTopicsPage([])
    const input = screen.getByLabelText('New topic')
    fireEvent.change(input, { target: { value: 'Docker' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add topic' }))

    expect(screen.getByText('Docker')).toBeInTheDocument()
    expect(input).toHaveValue('')
  })

  it('trims whitespace from the new topic name', () => {
    renderTopicsPage([])
    fireEvent.change(screen.getByLabelText('New topic'), { target: { value: '  Docker  ' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add topic' }))
    expect(screen.getByText('Docker')).toBeInTheDocument()
  })

  it('shows a validation error and does not add a topic when the name is blank', () => {
    renderTopicsPage([])
    fireEvent.click(screen.getByRole('button', { name: 'Add topic' }))
    expect(screen.getByText('No topics yet. Add your first one below.')).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a topic name.')
  })

  it('clears the validation error once the user starts typing a name', () => {
    renderTopicsPage([])
    fireEvent.click(screen.getByRole('button', { name: 'Add topic' }))
    expect(screen.getByRole('alert')).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('New topic'), { target: { value: 'D' } })
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('offers the AI generation entry point', () => {
    renderTopicsPage([])
    expect(screen.getByRole('button', { name: 'Generate a topic with AI' })).toBeInTheDocument()
  })
})
