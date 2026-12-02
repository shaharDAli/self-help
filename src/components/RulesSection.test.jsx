import { fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { DataProvider, useData } from '../context/DataContext.jsx'
import RulesSection from './RulesSection.jsx'

const STORAGE_KEY = 'self-help-data-v2'

function renderRulesSection(topic) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([topic]))

  function Harness() {
    const { topics } = useData()
    const current = topics.find((t) => t.id === topic.id)
    return <RulesSection topic={current} />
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

describe('RulesSection', () => {
  it('shows an empty state when there are no rules', () => {
    renderRulesSection(baseTopic())
    expect(
      screen.getByText('No rules yet. Finishing a task adds one automatically.'),
    ).toBeInTheDocument()
  })

  it('renders each rule with its code and text', () => {
    renderRulesSection(
      baseTopic({
        rules: [
          { id: 'r1', code: 'R1', text: 'first rule' },
          { id: 'r2', code: 'R2', text: 'second rule' },
        ],
      }),
    )
    expect(screen.getByText('R1')).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Rule R1' })).toHaveValue('first rule')
    expect(screen.getByText('R2')).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Rule R2' })).toHaveValue('second rule')
  })

  it('does not show the intro line when there are no rules', () => {
    renderRulesSection(baseTopic())
    expect(screen.queryByText(/Read these in a minute/)).not.toBeInTheDocument()
  })

  it('shows the intro line once rules exist', () => {
    renderRulesSection(baseTopic({ rules: [{ id: 'r1', code: 'R1', text: 'a rule' }] }))
    expect(screen.getByText(/Read these in a minute/)).toBeInTheDocument()
  })

  it('shows the source task for a rule linked to one', () => {
    renderRulesSection(
      baseTopic({
        tasks: [{ id: 'task-1', number: 3, title: 'Variables', description: '', done: true, notes: '' }],
        rules: [{ id: 'r1', code: 'R1', text: 'a rule', taskId: 'task-1' }],
      }),
    )
    expect(screen.getByText('from task 3. Variables')).toBeInTheDocument()
  })

  it('does not show a source task line for a manually added rule', () => {
    renderRulesSection(baseTopic({ rules: [{ id: 'r1', code: 'R1', text: 'a rule' }] }))
    expect(screen.queryByText(/from task/)).not.toBeInTheDocument()
  })

  it("edits a rule's text in place", () => {
    renderRulesSection(baseTopic({ rules: [{ id: 'r1', code: 'R1', text: 'original text' }] }))
    const input = screen.getByRole('textbox', { name: 'Rule R1' })
    fireEvent.change(input, { target: { value: 'edited text' } })
    expect(input).toHaveValue('edited text')
  })

  it('removes a rule when its Remove button is clicked', () => {
    renderRulesSection(
      baseTopic({
        rules: [
          { id: 'r1', code: 'R1', text: 'keep me' },
          { id: 'r2', code: 'R2', text: 'remove me' },
        ],
      }),
    )
    const item = screen.getByRole('textbox', { name: 'Rule R2' }).closest('li')
    fireEvent.click(within(item).getByRole('button', { name: 'Remove' }))
    expect(screen.queryByRole('textbox', { name: 'Rule R2' })).not.toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Rule R1' })).toHaveValue('keep me')
  })

  it('adds a new rule with the next sequential code', () => {
    renderRulesSection(baseTopic({ rules: [{ id: 'r1', code: 'R1', text: 'first rule' }] }))
    fireEvent.change(screen.getByLabelText('New rule (one sentence)'), {
      target: { value: 'A new rule' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Add rule' }))

    expect(screen.getByText('R2')).toBeInTheDocument()
    expect(screen.getByRole('textbox', { name: 'Rule R2' })).toHaveValue('A new rule')
  })

  it('shows a validation error and does not add a rule when the text is blank', () => {
    renderRulesSection(baseTopic())
    fireEvent.click(screen.getByRole('button', { name: 'Add rule' }))
    expect(
      screen.getByText('No rules yet. Finishing a task adds one automatically.'),
    ).toBeInTheDocument()
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a rule.')
  })

  it('clears the validation error once the user starts typing a rule', () => {
    renderRulesSection(baseTopic())
    fireEvent.click(screen.getByRole('button', { name: 'Add rule' }))
    expect(screen.getByRole('alert')).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('New rule (one sentence)'), { target: { value: 'A' } })
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })
})
