import { useEffect, useState } from 'react'
import { mapLimited, projects, projectSummary, weeklyTime, type Project, type Summary } from './tracker'

export type Snapshot = {
  list?: Project[]
  summaries?: Summary[]
  hours?: number
  failed?: 'projects' | 'activity' | 'time'
}

export function useOverview(revision: number, scope: 'projects' | 'tasks' | 'overview' = 'overview') {
  const [snapshot, setSnapshot] = useState<Snapshot>({})
  useEffect(() => {
    const controller = new AbortController()
    const { signal } = controller
    function update(next: Snapshot) {
      if (!signal.aborted) setSnapshot(next)
    }
    async function load() {
      let state: Snapshot = {}
      let stage: Snapshot['failed'] = 'projects'
      try {
        const list = await projects(signal)
        state = { list }
        if (!signal.aborted) setSnapshot(previous=>({...previous,...state,failed:undefined}))
        if (scope === 'projects') return
        stage = 'activity'
        const summaries = await mapLimited(list, p => projectSummary(p, signal), signal)
        state = { list, summaries }
        if (!signal.aborted) setSnapshot(previous=>({...previous,...state,failed:undefined}))
        if (scope !== 'overview') return
        stage = 'time'
        const now = new Date()
        const monday = new Date(now)
        monday.setDate(now.getDate() - (now.getDay() + 6) % 7)
        monday.setHours(0, 0, 0, 0)
        const tasks = summaries.flatMap(({ project, tasks }) => tasks.map(task => ({ project, task })))
        const times = await mapLimited(tasks, ({ project, task }) => weeklyTime(project.id, task.id, monday, now, signal), signal)
        update({ ...state, hours: times.reduce((total, time) => total + time, 0) / 3600 })
      } catch {
        update({ ...state, failed: stage })
        controller.abort()
      }
    }
    void load()
    return () => controller.abort()
  }, [revision, scope])
  return snapshot
}
