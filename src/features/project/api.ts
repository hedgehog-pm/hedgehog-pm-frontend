import { mapLimited, pages, request, type Option, type Project, type Task, type Worklog, type Status } from '../workspaces/tracker'

export const pathFor = (id: number) => '/projects/' + id
export function save<T>(path: string, method: 'POST' | 'PUT' | 'DELETE', body?: unknown) {
  return request<T>(path, { method, headers: body ? { 'Content-Type': 'application/json' } : undefined, body: JSON.stringify(body) })
}
export async function projectData(id: number, signal: AbortSignal) {
  const base = pathFor(id)
  const [project,tasks,modules,statuses,types,priorities] = await Promise.all([
    request<Project>(base,{signal}), pages<Task>(base+'/tasks',signal), pages<Option>(base+'/modules',signal),
    request<{items:Status[]}>(base+'/statuses',{signal}), request<{items:Option[]}>(base+'/task-types',{signal}),
    request<{items:Option[]; default_priority_id:number}>(base+'/priorities',{signal}),
  ])
  return { project,tasks,modules,statuses:statuses.items,types:types.items,priorities:priorities.items,defaultPriority:priorities.default_priority_id }
}
export type ProjectData = Awaited<ReturnType<typeof projectData>>
export type Column = Option & { position: number; status_ids: number[] }
export type Board = Option & { columns: Column[] }
export async function boardData(project: number, boardId: number, signal: AbortSignal) {
  const base = pathFor(project)+'/boards/'+boardId
  const board = await request<Board>(base,{signal})
  const columns = await mapLimited(board.columns, async col => {
    const items: Task[] = []
    const cursors = new Set<string>()
    let cursor: string | null = null
    do {
      const query = new URLSearchParams({ limit: '200' })
      if (cursor) query.set('cursor', cursor)
      const page = await request<{ items:Task[]; next_cursor:string|null }>(base+'/columns/'+col.id+'/tasks?'+query,{signal})
      items.push(...page.items)
      cursor = page.next_cursor
      if (cursor && cursors.has(cursor)) throw new Error('Tracker returned a repeated cursor')
      if (cursor) cursors.add(cursor)
    } while (cursor)
    return { ...col, tasks:items }
  },signal)
  return { ...board,columns:columns.sort((a,b)=>a.position-b.position) }
}
export function projectTime(id: number, tasks: Task[], signal: AbortSignal) {
  return mapLimited(tasks, async task => {
    const logs = await pages<Worklog>(pathFor(id)+'/tasks/'+task.id+'/worklogs',signal)
    return logs.map(log=>({ ...log,task }))
  },signal).then(groups => groups.flat().sort((a,b)=>Date.parse(b.started_at)-Date.parse(a.started_at) || b.id-a.id))
}
