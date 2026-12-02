import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { seedTopics } from '../data/seed'
import { loadData, saveData, makeId } from '../data/storage'
import { useAuth } from './AuthContext'
import { supabase, isSupabaseConfigured } from '../data/supabaseClient'

const DataContext = createContext(null)
const SYNC_DEBOUNCE_MS = 1000

export function DataProvider({ children }) {
  const { user } = useAuth()
  const [topics, setTopics] = useState(() => loadData(seedTopics))
  const [syncState, setSyncState] = useState('idle') // idle | loading | syncing | error
  const skipNextPushRef = useRef(false)
  const pushTimerRef = useRef(null)

  // Always cache locally first, so the app keeps working offline and
  // without Supabase configured at all.
  useEffect(() => {
    saveData(topics)
  }, [topics])

  // Once signed in, pull whatever is saved in the cloud for this account.
  // If there's nothing there yet, push up what's currently local so this
  // becomes the starting point for every other laptop.
  useEffect(() => {
    if (!isSupabaseConfigured || !user) return undefined
    let cancelled = false
    setSyncState('loading')
    supabase
      .from('app_data')
      .select('topics')
      .eq('user_id', user.id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (cancelled) return
        if (error) {
          console.warn('Failed to load topics from Supabase', error)
          setSyncState('error')
          return
        }
        if (data?.topics) {
          skipNextPushRef.current = true
          setTopics(data.topics)
        } else {
          pushToSupabase(topics)
        }
        setSyncState('idle')
      })
    return () => {
      cancelled = true
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user])

  function pushToSupabase(data) {
    if (!isSupabaseConfigured || !user) return
    supabase
      .from('app_data')
      .upsert({ user_id: user.id, topics: data, updated_at: new Date().toISOString() })
      .then(({ error }) => {
        if (error) {
          console.warn('Failed to sync topics to Supabase', error)
          setSyncState('error')
        } else {
          setSyncState('idle')
        }
      })
  }

  // Debounce pushes so every keystroke/checkbox doesn't fire a request.
  useEffect(() => {
    if (!isSupabaseConfigured || !user) return undefined
    if (skipNextPushRef.current) {
      skipNextPushRef.current = false
      return undefined
    }
    setSyncState('syncing')
    clearTimeout(pushTimerRef.current)
    pushTimerRef.current = setTimeout(() => pushToSupabase(topics), SYNC_DEBOUNCE_MS)
    return () => clearTimeout(pushTimerRef.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [topics, user])

  function addTopic(name) {
    const id = makeId()
    setTopics((prev) => [
      ...prev,
      {
        id,
        name,
        slug: id,
        tasks: [],
        rules: [],
      },
    ])
    return id
  }

  function addTopicFromImport({ name, tasks, rules }) {
    const id = makeId()
    setTopics((prev) => [
      ...prev,
      {
        id,
        name,
        slug: id,
        tasks: (tasks || []).map((task) => ({
          id: makeId(),
          number: task.number,
          title: task.title,
          description: task.description || '',
          done: false,
          notes: '',
        })),
        rules: (rules || []).map((rule) => ({
          id: makeId(),
          code: rule.code,
          text: rule.text,
        })),
      },
    ])
    return id
  }

  function removeTopic(topicId) {
    setTopics((prev) => prev.filter((t) => t.id !== topicId))
  }

  function updateTopic(topicId, updater) {
    setTopics((prev) => prev.map((t) => (t.id === topicId ? updater(t) : t)))
  }

  function resetToSeed() {
    setTopics(seedTopics)
  }

  const value = {
    topics,
    addTopic,
    addTopicFromImport,
    removeTopic,
    updateTopic,
    resetToSeed,
    cloudSyncEnabled: isSupabaseConfigured,
    syncState,
  }

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData() {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useData must be used within a DataProvider')
  return ctx
}
