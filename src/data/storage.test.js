import { afterEach, describe, expect, it, vi } from 'vitest'
import { loadData, saveData, makeId } from './storage'

const STORAGE_KEY = 'self-help-data-v2'

describe('storage', () => {
  afterEach(() => {
    localStorage.clear()
    vi.restoreAllMocks()
  })

  describe('loadData', () => {
    it('returns the seed when nothing is stored', () => {
      const seed = [{ id: 'seed' }]
      expect(loadData(seed)).toBe(seed)
    })

    it('returns parsed data when valid JSON is stored', () => {
      const stored = [{ id: 'stored-topic' }]
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stored))
      expect(loadData([])).toEqual(stored)
    })

    it('falls back to the seed and warns when stored JSON is corrupt', () => {
      localStorage.setItem(STORAGE_KEY, '{not valid json')
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      const seed = [{ id: 'seed' }]
      expect(loadData(seed)).toBe(seed)
      expect(warn).toHaveBeenCalled()
    })

    it('falls back to the seed when localStorage access throws', () => {
      const getItemSpy = vi
        .spyOn(Storage.prototype, 'getItem')
        .mockImplementation(() => {
          throw new Error('access denied')
        })
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      const seed = [{ id: 'seed' }]
      expect(loadData(seed)).toBe(seed)
      expect(warn).toHaveBeenCalled()
      getItemSpy.mockRestore()
    })
  })

  describe('saveData', () => {
    it('serializes and writes data under the storage key', () => {
      const data = [{ id: 'a', name: 'Topic A' }]
      saveData(data)
      expect(JSON.parse(localStorage.getItem(STORAGE_KEY))).toEqual(data)
    })

    it('swallows errors and warns when writing fails (e.g. quota exceeded)', () => {
      const setItemSpy = vi
        .spyOn(Storage.prototype, 'setItem')
        .mockImplementation(() => {
          throw new Error('QuotaExceededError')
        })
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
      expect(() => saveData([{ id: 'a' }])).not.toThrow()
      expect(warn).toHaveBeenCalled()
      setItemSpy.mockRestore()
    })
  })

  describe('makeId', () => {
    it('returns a string id', () => {
      expect(typeof makeId()).toBe('string')
      expect(makeId().length).toBeGreaterThan(0)
    })

    it('returns unique ids across calls', () => {
      const ids = new Set(Array.from({ length: 20 }, () => makeId()))
      expect(ids.size).toBe(20)
    })

    it('uses crypto.randomUUID when available', () => {
      const spy = vi.spyOn(crypto, 'randomUUID').mockReturnValue('fixed-uuid')
      expect(makeId()).toBe('fixed-uuid')
      spy.mockRestore()
    })

    it('falls back to a generated id when crypto.randomUUID is unavailable', () => {
      vi.stubGlobal('crypto', {})
      try {
        const id = makeId()
        expect(id.startsWith('id-')).toBe(true)
      } finally {
        vi.unstubAllGlobals()
      }
    })

    it('falls back to a generated id when crypto itself is unavailable', () => {
      vi.stubGlobal('crypto', undefined)
      try {
        const id = makeId()
        expect(id.startsWith('id-')).toBe(true)
      } finally {
        vi.unstubAllGlobals()
      }
    })
  })
})
