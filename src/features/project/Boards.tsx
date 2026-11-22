import { useTrackerLabel } from '../workspaces/trackerLabel'
import { useCallback,useEffect,useRef,useState, type ReactNode } from 'react'
import { Dropdown, Input } from 'antd'
import Button from '../../ui/atoms/button/Button'
import { pages,taskTransitions,type Option,type Task } from '../workspaces/tracker'
import { useText } from '../workspaces/SectionUI'
import { useProject } from './context'
import { boardData,pathFor,save,type Column } from './api'
import { useLoad } from './useLoad'
import { ProjectDialog,requiredText } from './ProjectDialog'
import { BoardCanvas, type Destination } from './BoardCanvas'
import { placeTask } from './boardOrder'
import layout from './Board.module.scss'
import styles from './Project.module.scss'

export function Boards({visible}:{visible:number[]}){
  const {data}=useProject()
  const l=useText()
  const url=pathFor(data.project.id)+'/boards'
  const list=useLoad(useCallback(s=>pages<Option>(url,s),[url]))
  const [chosen,choose]=useState(0)
  const [newBoard,create]=useState(false)
  const id=list.value?.find(b=>b.id===chosen)?.id ?? list.value?.[0]?.id
  const picker=<select aria-label={l('Доска')} className={styles.control} value={id??''} onChange={e=>choose(Number(e.target.value))}>
    {list.value?.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select>
  return <>{!id && <div className={layout.toolbar} data-board-tools>{picker}<Button onClick={()=>create(true)}>{l('Создать доску')}</Button></div>}
    {list.error && <p role="alert">{list.error} <Button onClick={list.refresh}>{l('Повторить')}</Button></p>}
    {id ? <BoardView create={()=>create(true)} picker={picker} key={id} id={id} visible={visible} changed={list.refresh}/> : <p>{l(list.pending?'Загрузка…':'Досок пока нет')}</p>}
    {newBoard && <ProjectDialog title={l('Создать доску')} submit={l('Создать')} close={()=>create(false)} onSave={async f=>{
      const board=await save<Option>(url,'POST',{name:requiredText(f,'name',l('Введите название'))});choose(board.id);list.refresh()
    }}><label>{l('Название')}<Input name="name" autoFocus required/></label></ProjectDialog>}
  </>
}
type Action = { kind:'rename'|'delete'|'column'|'remove-column'; column?:Column }
function BoardView({id,visible,changed,picker,create}:{create:()=>void;picker:ReactNode;id:number;visible:number[];changed:()=>void}){
  const {data,refresh}=useProject(), label=useTrackerLabel()
  const l=useText()
  const pid=data.project.id,url=pathFor(pid)+'/boards/'+id
  const loaded=useLoad(useCallback(s=>boardData(pid,id,s),[pid,id,data]))
  const board=loaded.value
  const [action,setAction]=useState<Action>()
  const [move,setMove]=useState<{task:Task;column?:Column;before?:number}>()
  const [adding,setAdding]=useState<Column>()
  const [busy,setBusy]=useState(false)
  const [notice,setNotice]=useState('')
  const lock=useRef(false)
  const life=useRef<AbortController | undefined>(undefined)
  useEffect(()=>{const ctrl=new AbortController();life.current=ctrl;return ()=>ctrl.abort()},[])
  async function drop(task:Task,dest:Destination) {
    if (!board || lock.current || loaded.pending) return
    const next=placeTask(board.columns,task,dest)
    if(next===board.columns) return
    const column=board.columns.find(c=>c.id===dest.column)!
    const signal=life.current!.signal
    lock.current=true;setBusy(true);setNotice('')
    try {
      let transition:number|null=null
      if(!column.status_ids.includes(task.status_id)) {
        const available=await taskTransitions(pid,task.id,signal)
        const choices=available.items.filter(t=>column.status_ids.includes(t.to.id))
        if(!choices.length) throw new Error(l('Нет доступного перехода в эту колонку'))
        if(choices.length>1) { setMove({task,column,before:dest.before});return }
        transition=choices[0].id
      }
      if(signal.aborted) return
      loaded.replace({...board,columns:next})
      await save(url+'/tasks/'+task.id+'/move','POST',{column_id:column.id,before_task_id:dest.before??null,transition_id:transition})
      if(!signal.aborted){setNotice(task.key+' · '+column.name);refresh();loaded.refresh()}
    } catch(error) {
      if(!signal.aborted){loaded.replace(board);setNotice(error instanceof Error?error.message:String(error));loaded.refresh()}
    } finally {lock.current=false;if(!signal.aborted)setBusy(false)}
  }
  const labels={rename:'Переименовать доску',delete:'Удалить доску',column:'Колонка','remove-column':'Удалить колонку'}
  if (!board) return <p>{loaded.error || l('Загрузка…')} {loaded.error && <Button onClick={loaded.refresh}>{l('Повторить')}</Button>}</p>
  const available=data.statuses.filter(s=>!board.columns.some(c=>c.id!==action?.column?.id && c.status_ids.includes(s.id)))
  const canAdd=data.statuses.some(s=>!board.columns.some(c=>c.status_ids.includes(s.id)))
  return <><div className={layout.toolbar} data-board-tools>{picker}
    <Dropdown trigger={['click']} menu={{items:[
      {key:'create',label:l('Создать доску'),onClick:create},
      {key:'column',label:l('Добавить колонку'),onClick:()=>canAdd ? setAction({kind:'column'}) : setNotice(l('Все статусы проекта уже распределены. Каждой колонке нужен хотя бы один отдельный статус. Чтобы добавить колонку, освободите статус в другой колонке или расширьте рабочий процесс проекта.'))},
      {key:'rename',label:l(labels.rename),onClick:()=>setAction({kind:'rename'})},
      {key:'delete',label:l(labels.delete),danger:true,onClick:()=>setAction({kind:'delete'})},
    ]}}><button disabled={busy || loaded.pending} className={layout.settings} aria-label={l('Настройки доски')} title={l('Настройки доски')}>⋯</button></Dropdown></div>
    {notice && <p role="status" className={layout.notice}>{notice}</p>}
    <BoardCanvas columns={board.columns} visible={visible} busy={busy || loaded.pending} move={drop}
      configure={column=>setAction({kind:'column',column})} remove={column=>setAction({kind:'remove-column',column})}
      add={setAdding}/>
    {adding && <ProjectDialog title={l('Добавить задачу')} subtitle={adding.name} submit={l('Добавить')} close={()=>setAdding(undefined)} onSave={async f=>{
      const task=data.tasks.find(t=>t.id===Number(f.get('task')))
      if(task)await drop(task,{column:adding.id})
    }}><label>{l('Задача')}<select required name="task" defaultValue=""><option value="" disabled>—</option>{data.tasks.filter(t=>!adding.status_ids.includes(t.status_id)).map(t=><option key={t.id} value={t.id}>{t.key} · {t.title}</option>)}</select></label></ProjectDialog>}
    {action && <ProjectDialog title={l(labels[action.kind])} danger={action.kind==='delete'||action.kind==='remove-column'} submit={l(action.kind.includes('delete')||action.kind==='remove-column'?'Удалить':'Сохранить')} close={()=>setAction(undefined)} onSave={async f=>{
      const c=action.column
      if(action.kind==='delete'){await save(url,'DELETE');changed();return}
      if(action.kind==='remove-column') await save(url+'/columns/'+c!.id,'DELETE')
      else if(action.kind==='rename'){await save(url,'PUT',{name:requiredText(f,'name',l('Введите название'))});changed()}
      else await save(url+'/columns'+(c?'/'+c.id:''),c?'PUT':'POST',{name:requiredText(f,'name',l('Введите название')),position:Number(f.get('position')),status_ids:f.getAll('statuses').map(Number)})
      loaded.refresh()
    }}>
      {action.kind==='delete' || action.kind==='remove-column' ? <p>{action.column?.name??board.name}</p> : <label>{l('Название')}<Input name="name" required defaultValue={action.kind==='rename'?board.name:action.column?.name}/></label>}
      {action.kind==='column' && <><label>{l('Позиция')}<input name="position" type="number" min="0" defaultValue={action.column?.position??board.columns.length} required/></label>
        <label>{l('Статусы')}<select required name="statuses" multiple defaultValue={action.column?.status_ids.map(String)??[]}>{available.map(s=><option key={s.id} value={s.id}>{label(s.name)}</option>)}</select></label></>}
    </ProjectDialog>}
    {move && <MoveTask task={move.task} columns={board.columns} target={move.column?.id} before={move.before} url={url} close={()=>setMove(undefined)} done={()=>{refresh();loaded.refresh()}}/>}
  </>
}
function MoveTask({task,columns,target,before,url,close,done}:{task:Task;columns:Column[];target?:number;before?:number;url:string;close:()=>void;done:()=>void}){
  const {data}=useProject(),l=useText(),label=useTrackerLabel()
  const [column,setColumn]=useState(target??columns[0]?.id)
  const transitions=useLoad(useCallback(s=>taskTransitions(data.project.id,task.id,s),[data.project.id,task.id]))
  const col=columns.find(c=>c.id===column)
  const same=col?.status_ids.includes(task.status_id)
  const options=transitions.value?.items.filter(t=>col?.status_ids.includes(t.to.id))
  return <ProjectDialog title={l('Переместить задачу')} subtitle={task.key+' · '+task.title} submit={l('Переместить')} close={close} onSave={async f=>{
    await save(url+'/tasks/'+task.id+'/move','POST',{column_id:column,before_task_id:column===target?before??null:null,transition_id:same?null:Number(f.get('transition'))});done()
  }}><label>{l('Колонка')}<select value={column} onChange={e=>setColumn(Number(e.target.value))}>{columns.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
    {!same&&<label>{l('Выберите переход')}<select required name="transition" key={column}><option value="">—</option>{options?.map(t=><option key={t.id} value={t.id}>{label(t.name)}</option>)}</select></label>}
    {transitions.error && <p>{transitions.error} <Button onClick={transitions.refresh}>{l('Повторить')}</Button></p>}
  </ProjectDialog>
}
