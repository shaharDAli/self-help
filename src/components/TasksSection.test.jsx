import { fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { DataProvider, useData } from '../context/DataContext.jsx'
import TasksSection from './TasksSection.jsx'

const STORAGE_KEY = 'self-help-data-v2'

function renderTasksSection(topic) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([topic]))

  function Harness() {
    const { topics } = useData()
    const current = topics.find((t) => t.id === topic.id)
    return <TasksSection topic={current} />
  }

  return render(
    <DataProvider>
      <Harness />
    </DataProvider>,
  )
}

function baseTopic(overrides = {}) {
  return {
    id: 't1',
    name: 'Test Topic',
    slug: 't1',
    tasks: [],
    rules: [],
    ...overrides,
  }
}

afterEach(() => {
  localStorage.clear()
})

describe('TasksSection', () => {
  it('shows an empty state when there are no tasks', () => {
    renderTasksSection(baseTopic())
    expect(screen.getByText('No tasks yet.')).toBeInTheDocument()
  })

  it('renders tasks sorted by number with their title and description', () => {
    renderTasksSection(
      baseTopic({
        tasks: [
          { id: 'task-2', number: 2, title: 'Second task', description: '', done: false, notes: '' },
          {
            id: 'task-1',
            number: 1,
            title: 'First task',
            description: 'desc one',
            done: false,
            notes: '',
          },
        ],
      }),
    )
    const items = screen.getAllByRole('listitem')
    expect(items[0]).toHaveTextContent('1. First task')
    expect(items[0]).toHaveTextContent('desc one')
    expect(items[1]).toHaveTextContent('2. Second task')
  })

  it('badges the first not-done task as "Up next"', () => {
    renderTasksSection(
      baseTopic({
        tasks: [
          { id: 'task-1', number: 1, title: 'Done already', description: '', done: true, notes: '' },
          { id: 'task-2', number: 2, title: 'Not done', description: '', done: false, notes: '' },
          { id: 'task-3', number: 3, title: 'Also not done', description: '', done: false, notes: '' },
        ],
      }),
    )
    const items = screen.getAllByRole('listitem')
    expect(items[1]).toHaveTextContent('Up next')
    expect(items[0]).not.toHaveTextContent('Up next')
    expect(items[2]).not.toHaveTextContent('Up next')
  })

  it('marking an incomplete task done creates a rule drafted from its notes or description', () => {
    renderTasksSection(
      baseTopic({
        tasks: [
          {
            id: 'task-1',
            number: 1,
            title: 'First task',
            description: 'desc one',
            done: false,
            notes: '',
          },
        ],
      }),
    )
    fireEvent.click(screen.getByRole('checkbox', { name: 'Mark task 1 done' }))
    expect(screen.getByRole('checkbox', { name: 'Mark task 1 done' })).toBeChecked()
    expect(
      screen.getByRole('textbox', { name: 'Rule learned from task 1' }),
    ).toHaveValue('First task: desc one')
    expect(screen.getByText('R1')).toBeInTheDocument()
  })

  it('does not create a duplicate rule when a task is toggled off and on again', () => {
    renderTasksSection(
      baseTopic({
        tasks: [
          {
            id: 'task-2',
            number: 1,
            title: 'Already has a rule',
            description: '',
            done: true,
            notes: '',
          },
        ],
        rules: [{ id: 'r1', code: 'R1', text: 'existing rule', taskId: 'task-2' }],
      }),
    )
    const checkbox = screen.getByRole('checkbox', { name: 'Mark task 1 done' })
    expect(checkbox).toBeChecked()
    expect(screen.getByRole('textbox', { name: 'Rule learned from task 1' })).toHaveValue(
      'existing rule',
    )

    fireEvent.click(checkbox) // mark undone
    expect(checkbox).not.toBeChecked()
    expect(screen.queryByRole('textbox', { name: 'Rule learned from task 1' })).not.toBeInTheDocument()

    fireEvent.click(checkbox) // mark done again
    expect(checkbox).toBeChecked()
    expect(screen.getAllByText('R1')).toHaveLength(1)
    expect(screen.getByRole('textbox', { name: 'Rule learned from task 1' })).toHaveValue(
      'existing rule',
    )
  })

  it('lets the rule text for a done task be edited directly', () => {
    renderTasksSection(
      baseTopic({
        tasks: [
          { id: 'task-2', number: 1, title: 'Task with rule', description: '', done: true, notes: '' },
        ],
        rules: [{ id: 'r1', code: 'R1', text: 'original rule text', taskId: 'task-2' }],
      }),
    )
    const input = screen.getByRole('textbox', { name: 'Rule learned from task 1' })
    fireEvent.change(input, { target: { value: 'updated rule text' } })
    expect(input).toHaveValue('updated rule text')
  })

  it('expands notes and saves what is typed into them', () => {
    renderTasksSection(
      baseTopic({
        tasks: [
          { id: 'task-1', number: 1, title: 'First task', description: '', done: false, notes: '' },
        ],
      }),
    )
    expect(screen.getByText('Notes (none yet)')).toBeInTheDocument()
    fireEvent.click(screen.getByText('Notes (none yet)'))
    const textarea = screen.getByRole('textbox', { name: 'Notes for task 1' })
    fireEvent.change(textarea, { target: { value: 'Tried X, got error Y' } })
    expect(textarea).toHaveValue('Tried X, got error Y')
  })

  it('removes a task when its Remove button is clicked', () => {
    renderTasksSection(
      baseTopic({
        tasks: [
          { id: 'task-1', number: 1, title: 'Keep me', description: '', done: false, notes: '' },
          { id: 'task-2', number: 2, title: 'Remove me', description: '', done: false, notes: '' },
        ],
      }),
    )
    const item = screen.getByText(/Remove me/).closest('li')
    fireEvent.click(within(item).getByRole('button', { name: 'Remove' }))
    expect(screen.queryByText(/Remove me/)).not.toBeInTheDocument()
    expect(screen.getByText(/Keep me/)).toBeInTheDocument()
  })

  it('adds a new task with an auto-incremented number', () => {
    renderTasksSection(
      baseTopic({
        tasks: [{ id: 'task-1', number: 1, title: 'Existing', description: '', done: false, notes: '' }],
      }),
    )
    fireEvent.change(screen.getByLabelText('New task title'), {
      target: { value: 'New task' },
    })
    fireEvent.change(screen.getByLabelText('Description'), {
      target: { value: 'a new description' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Add task' }))

    expect(screen.getByText(/2\. New task/)).toBeInTheDocument()
    expect(screen.getByText('a new description')).toBeInTheDocument()
  })

  it('starts numbering at 1 when adding the first task', () => {
    renderTasksSection(baseTopic())
    fireEvent.change(screen.getByLabelText('New task title'), {
      target: { value: 'First ever task' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Add task' }))
    expect(screen.getByText(/1\. First ever task/)).toBeInTheDocument()
  })

  it('shows a validation error and does not add a task when the title is blank', () => {
    renderTasksSection(baseTopic())
    fireEvent.click(screen.getByRole('button', { name: 'Add task' }))
    expect(screen.getByText('No tasks yet.')).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a task title.')
  })

  it('clears the validation error once the user starts typing a title', () => {
    renderTasksSection(baseTopic())
    fireEvent.click(screen.getByRole('button', { name: 'Add task' }))
    expect(screen.getByRole('alert')).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('New task title'), { target: { value: 'A' } })
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
