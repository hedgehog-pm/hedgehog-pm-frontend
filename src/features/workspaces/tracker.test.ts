import { afterEach, expect, it, vi } from 'vitest'
import { changeTaskStatus, createProject, createTask, projects, projectSummary, weeklyTime } from './tracker'

const signal = new AbortController().signal
const project = { id: 7, key: 'WEB', name: 'Website' }
afterEach(() => vi.unstubAllGlobals())

it('uses the returned page size and offset until a short page', async () => {
  const fetch = vi.fn()
    .mockResolvedValueOnce(Response.json({ items: [project], limit: 1, offset: 0 }))
    .mockResolvedValueOnce(Response.json({ items: [], limit: 1, offset: 1 }))
  vi.stubGlobal('fetch', fetch)
  expect(await projects(signal)).toEqual([project])
  expect(fetch.mock.calls[1][0]).toMatch(/offset=1$/)
})

it('counts completion by status category rather than status id or display name', async () => {
  vi.stubGlobal('fetch', async (path: string) => Response.json(path.includes('/statuses')
    ? { items: [{ id: 8, category: 'done' }, { id: 1, category: 'todo' }] }
    : { items: [{ status_id: 8 }, { status_id: 1 }], offset: 0, limit: 200 }))
  expect((await projectSummary(project, signal)).done).toBe(1)
})

it('includes only work starting within the selected week', async () => {
  vi.stubGlobal('fetch', async () => Response.json({ items: [
    { started_at: '2026-11-15T23:59:59Z', time_spent_seconds: 900 },
    { started_at: '2026-11-16T00:00:00Z', time_spent_seconds: 60 },
  ], limit: 200, offset: 0 }))
  expect(await weeklyTime(7, 1, new Date('2026-11-16T00:00:00Z'), new Date('2026-11-20T12:00:00Z'), signal)).toBe(60)
})

it('posts exactly the documented fields and exposes conflicts to the form', async () => {
  const fetch = vi.fn().mockResolvedValue(Response.json({ code: 'conflict', error: 'Duplicate key' }, { status: 409 }))
  vi.stubGlobal('fetch', fetch)
  await expect(createProject('WEB', 'Website')).rejects.toMatchObject({ statusCode: 409 })
  expect(fetch.mock.calls[0][1]).toMatchObject({ method: 'POST', body: JSON.stringify({ key: 'WEB', name: 'Website' }) })
})

it('keeps workspace-only task ownership out of the Tracker request', async () => {
  const fetch = vi.fn().mockResolvedValue(Response.json({ id: 8, key: 'WEB-8' }, { status: 201 }))
  vi.stubGlobal('fetch', fetch)
  const input = { title: 'Review', description: '', task_type_id: 2, due_date: null }
  await expect(createTask(7, input)).resolves.toMatchObject({ key: 'WEB-8' })
  expect(fetch.mock.calls[0][0]).toMatch(/\/projects\/7\/tasks$/)
  expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual(input)
})

it('submits the transition ID on the selected project task', async () => {
  const fetch = vi.fn().mockResolvedValue(Response.json({ id: 3, status_id: 8 }))
  vi.stubGlobal('fetch', fetch)
  await changeTaskStatus(2, 3, 18)
  expect(fetch.mock.calls[0][0]).toMatch(/\/projects\/2\/tasks\/3\/transitions$/)
  expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual({ transition_id: 18 })
})
