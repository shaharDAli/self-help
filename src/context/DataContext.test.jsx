import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { DataProvider, useData } from './DataContext'
import { seedTopics } from '../data/seed'

const STORAGE_KEY = 'self-help-data-v2'

function wrapper({ children }) {
  return <DataProvider>{children}</DataProvider>
}

describe('useData', () => {
  afterEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  it('throws when used outside a DataProvider', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => renderHook(() => useData())).toThrow(
      'useData must be used within a DataProvider',
    )
    consoleError.mockRestore()
  })

  it('initializes from the seed data when localStorage is empty', () => {
    const { result } = renderHook(() => useData(), { wrapper })
    expect(result.current.topics).toEqual(seedTopics)
  })

  it('initializes from localStorage when data was previously saved', () => {
    const stored = [{ id: 't1', name: 'Stored Topic', slug: 't1', tasks: [], rules: [] }]
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stored))
    const { result } = renderHook(() => useData(), { wrapper })
    expect(result.current.topics).toEqual(stored)
  })

  it('persists topic state to localStorage on changes', () => {
    const { result } = renderHook(() => useData(), { wrapper })
    act(() => {
      result.current.addTopic('Docker')
    })
    const persisted = JSON.parse(localStorage.getItem(STORAGE_KEY))
    expect(persisted).toHaveLength(seedTopics.length + 1)
    expect(persisted.at(-1).name).toBe('Docker')
  })

  describe('addTopic', () => {
    it('adds a topic with empty tasks and rules and returns its id', () => {
      const { result } = renderHook(() => useData(), { wrapper })
      let newId
      act(() => {
        newId = result.current.addTopic('Kubernetes')
      })
      const added = result.current.topics.find((t) => t.id === newId)
      expect(added).toBeTruthy()
      expect(added).toMatchObject({ name: 'Kubernetes', slug: newId, tasks: [], rules: [] })
    })
  })

  describe('addTopicFromImport', () => {
    it('maps tasks and rules, assigning fresh ids and default fields', () => {
      const { result } = renderHook(() => useData(), { wrapper })
      let newId
      act(() => {
        newId = result.current.addTopicFromImport({
          name: 'Docker',
          tasks: [{ number: 1, title: 'Hello', description: 'first run' }],
          rules: [{ code: 'R1', text: 'quote your labels' }],
        })
      })
      const added = result.current.topics.find((t) => t.id === newId)
      expect(added.name).toBe('Docker')
      expect(added.tasks).toEqual([
        {
          id: expect.any(String),
          number: 1,
          title: 'Hello',
          description: 'first run',
          done: false,
          notes: '',
        },
      ])
      expect(added.rules).toEqual([{ id: expect.any(String), code: 'R1', text: 'quote your labels' }])
    })

    it('defaults to empty tasks and rules when none are provided', () => {
      const { result } = renderHook(() => useData(), { wrapper })
      let newId
      act(() => {
        newId = result.current.addTopicFromImport({ name: 'Empty Topic' })
      })
      const added = result.current.topics.find((t) => t.id === newId)
      expect(added.tasks).toEqual([])
      expect(added.rules).toEqual([])
    })

    it('defaults a missing task description to an empty string', () => {
      const { result } = renderHook(() => useData(), { wrapper })
      let newId
      act(() => {
        newId = result.current.addTopicFromImport({
          name: 'Docker',
          tasks: [{ number: 1, title: 'Hello' }],
        })
      })
      const added = result.current.topics.find((t) => t.id === newId)
      expect(added.tasks[0].description).toBe('')
    })
  })

  describe('removeTopic', () => {
    it('removes only the targeted topic', () => {
      const { result } = renderHook(() => useData(), { wrapper })
      let idToKeep
      act(() => {
        idToKeep = result.current.addTopic('Keep me')
      })
      act(() => {
        result.current.removeTopic('jenkins')
      })
      expect(result.current.topics.some((t) => t.id === 'jenkins')).toBe(false)
      expect(result.current.topics.some((t) => t.id === idToKeep)).toBe(true)
    })
  })

  describe('updateTopic', () => {
    it('applies the updater only to the matching topic', () => {
      const { result } = renderHook(() => useData(), { wrapper })
      act(() => {
        result.current.updateTopic('jenkins', (t) => ({ ...t, name: 'Renamed Jenkins' }))
      })
      const jenkins = result.current.topics.find((t) => t.id === 'jenkins')
      expect(jenkins.name).toBe('Renamed Jenkins')
    })

    it('leaves other topics untouched', () => {
      const { result } = renderHook(() => useData(), { wrapper })
      let otherId
      act(() => {
        otherId = result.current.addTopic('Other Topic')
      })
      act(() => {
        result.current.updateTopic('jenkins', (t) => ({ ...t, name: 'Renamed' }))
      })
      const other = result.current.topics.find((t) => t.id === otherId)
      expect(other.name).toBe('Other Topic')
    })
  })

  describe('resetToSeed', () => {
    it('restores the original seed topics after mutations', () => {
      const { result } = renderHook(() => useData(), { wrapper })
      act(() => {
        result.current.addTopic('Temporary')
        result.current.removeTopic('jenkins')
      })
      act(() => {
        result.current.resetToSeed()
      })
      expect(result.current.topics).toEqual(seedTopics)
    })
  })
})
