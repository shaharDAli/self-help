import { describe, expect, it } from 'vitest'
import { buildLadderPrompt, parseLadderResponse } from './prompt'

describe('buildLadderPrompt', () => {
  it('includes the trimmed topic name in the prompt', () => {
    const prompt = buildLadderPrompt('  Docker  ')
    expect(prompt).toContain('learning Docker using')
    expect(prompt).toContain('"topic": "Docker"')
  })

  it('uses a placeholder when the topic name is empty or whitespace', () => {
    expect(buildLadderPrompt('')).toContain('<your topic>')
    expect(buildLadderPrompt('   ')).toContain('<your topic>')
  })
})

describe('parseLadderResponse', () => {
  const validJson = JSON.stringify({
    topic: 'Docker',
    tasks: [
      { number: 1, title: 'Hello container', description: 'run your first container' },
      { number: 2, title: 'Volumes', description: 'persist data' },
    ],
  })

  it('throws when the input is empty', () => {
    expect(() => parseLadderResponse('')).toThrow('Paste the JSON reply')
    expect(() => parseLadderResponse('   ')).toThrow('Paste the JSON reply')
  })

  it('throws when no JSON object braces are found', () => {
    expect(() => parseLadderResponse('no json here')).toThrow("doesn't look like JSON")
  })

  it('throws when the closing brace appears before the opening brace', () => {
    expect(() => parseLadderResponse('} some text {')).toThrow("doesn't look like JSON")
  })

  it('throws when the extracted text is not valid JSON', () => {
    expect(() => parseLadderResponse('{ not: valid json }')).toThrow("Couldn't parse")
  })

  it('throws when "topic" is missing or blank', () => {
    expect(() => parseLadderResponse(JSON.stringify({ tasks: [{ number: 1, title: 'x' }] }))).toThrow(
      'missing a "topic" name',
    )
    expect(() =>
      parseLadderResponse(JSON.stringify({ topic: '   ', tasks: [{ number: 1, title: 'x' }] })),
    ).toThrow('missing a "topic" name')
  })

  it('throws when "tasks" is missing or an empty array', () => {
    expect(() => parseLadderResponse(JSON.stringify({ topic: 'Docker' }))).toThrow(
      'no "tasks" array',
    )
    expect(() => parseLadderResponse(JSON.stringify({ topic: 'Docker', tasks: [] }))).toThrow(
      'no "tasks" array',
    )
  })

  it('parses a well-formed reply into name and tasks', () => {
    const result = parseLadderResponse(validJson)
    expect(result.name).toBe('Docker')
    expect(result.tasks).toEqual([
      { number: 1, title: 'Hello container', description: 'run your first container' },
      { number: 2, title: 'Volumes', description: 'persist data' },
    ])
  })

  it('tolerates commentary or markdown fences around the JSON object', () => {
    const wrapped = `Sure, here you go:\n\`\`\`json\n${validJson}\n\`\`\`\nHope that helps!`
    const result = parseLadderResponse(wrapped)
    expect(result.name).toBe('Docker')
    expect(result.tasks).toHaveLength(2)
  })

  it('fills in defaults for tasks missing number, title, or description', () => {
    const raw = JSON.stringify({
      topic: 'Docker',
      tasks: [{}, { number: 'not-a-number', title: 42, description: null }],
    })
    const result = parseLadderResponse(raw)
    expect(result.tasks).toEqual([
      { number: 1, title: 'Level 1', description: '' },
      { number: 2, title: 'Level 2', description: '' },
    ])
  })

  it('trims whitespace from the topic name and task fields', () => {
    const raw = JSON.stringify({
      topic: '  Docker  ',
      tasks: [{ number: 1, title: '  Hello  ', description: '  desc  ' }],
    })
    const result = parseLadderResponse(raw)
    expect(result.name).toBe('Docker')
    expect(result.tasks[0]).toEqual({ number: 1, title: 'Hello', description: 'desc' })
  })
})
