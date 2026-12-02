import { describe, expect, it } from 'vitest'
import { nextRuleCode, makeRuleForTask } from './rules'

describe('nextRuleCode', () => {
  it('returns R1 when there are no rules', () => {
    expect(nextRuleCode([])).toBe('R1')
  })

  it('increments from the highest existing rule number', () => {
    expect(nextRuleCode([{ code: 'R1' }, { code: 'R3' }, { code: 'R2' }])).toBe('R4')
  })

  it('ignores malformed or missing codes, treating them as 0', () => {
    expect(nextRuleCode([{ code: 'not-a-number' }, { code: undefined }])).toBe('R1')
  })

  it('handles a single existing rule', () => {
    expect(nextRuleCode([{ code: 'R5' }])).toBe('R6')
  })
})

describe('makeRuleForTask', () => {
  const baseTask = {
    id: 'task-1',
    title: 'Hello pipeline',
    description: 'pipeline, agent, stages',
    notes: '',
  }

  it('uses the first non-blank line of notes as the rule text when present', () => {
    const task = { ...baseTask, notes: '\n  \nAlways quote the agent label.\nsecond line' }
    const rule = makeRuleForTask(task, [])
    expect(rule.text).toBe('Always quote the agent label.')
  })

  it('falls back to "title: description" when notes are empty but description exists', () => {
    const rule = makeRuleForTask(baseTask, [])
    expect(rule.text).toBe('Hello pipeline: pipeline, agent, stages')
  })

  it('falls back to the title alone when there are no notes and no description', () => {
    const task = { ...baseTask, description: '', notes: '' }
    const rule = makeRuleForTask(task, [])
    expect(rule.text).toBe('Hello pipeline')
  })

  it('falls back to the title alone when notes only contain whitespace', () => {
    const task = { ...baseTask, description: '', notes: '   \n   \n  ' }
    const rule = makeRuleForTask(task, [])
    expect(rule.text).toBe('Hello pipeline')
  })

  it('assigns the next rule code based on existing rules', () => {
    const rule = makeRuleForTask(baseTask, [{ code: 'R1' }, { code: 'R2' }])
    expect(rule.code).toBe('R3')
  })

  it('links the rule back to the originating task', () => {
    const rule = makeRuleForTask(baseTask, [])
    expect(rule.taskId).toBe('task-1')
  })

  it('generates a non-empty id', () => {
    const rule = makeRuleForTask(baseTask, [])
    expect(typeof rule.id).toBe('string')
    expect(rule.id.length).toBeGreaterThan(0)
  })
})
