import {afterEach,expect,it,vi} from 'vitest'
import {boardData,save} from './api'

afterEach(()=>vi.unstubAllGlobals())

it('preserves server ordering across cursor pages with encoded cursors',async()=>{
  const fetch=vi.fn()
    .mockResolvedValueOnce(Response.json({id:1,name:'A',columns:[{id:9,position:0,status_ids:[3]}]}))
    .mockResolvedValueOnce(Response.json({items:[{id:5}],next_cursor:'x+y/='}))
    .mockResolvedValueOnce(Response.json({items:[{id:11}],next_cursor:null}))
  vi.stubGlobal('fetch',fetch)
  const board=await boardData(7,1,new AbortController().signal)
  expect(board.columns[0].tasks.map(t=>t.id)).toEqual([5,11])
  expect(new URL(fetch.mock.calls[2][0],'http://localhost').searchParams.get('cursor')).toBe('x+y/=')
})

it('accepts a successful deletion without parsing a response body',async()=>{
  const fetch=vi.fn().mockResolvedValue(new Response(null,{status:204}))
  vi.stubGlobal('fetch',fetch)
  await expect(save('/projects/11/modules/2','DELETE')).resolves.toBeUndefined()
  expect(fetch.mock.calls[0][1].body).toBeUndefined()
})
