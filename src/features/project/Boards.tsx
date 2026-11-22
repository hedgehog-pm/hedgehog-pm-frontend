import { useTrackerLabel } from '../workspaces/trackerLabel'
import { useCallback,useState } from 'react'
import { Input } from 'antd'
import Button from '../../ui/atoms/button/Button'
import { pages,taskTransitions,type Option,type Task } from '../workspaces/tracker'
import { useText } from '../workspaces/SectionUI'
import { useProject } from './context'
import { boardData,pathFor,save,type Column } from './api'
import { useLoad } from './useLoad'
import { ProjectDialog,requiredText } from './ProjectDialog'
import styles from './Project.module.scss'

export function Boards({visible}:{visible:number[]}){
  const {data}=useProject()
  const l=useText()
  const url=pathFor(data.project.id)+'/boards'
  const list=useLoad(useCallback(s=>pages<Option>(url,s),[url]))
  const [chosen,choose]=useState(0)
  const [newBoard,create]=useState(false)
  const id=list.value?.find(b=>b.id===chosen)?.id ?? list.value?.[0]?.id
  return <><div className={styles.actions}><select aria-label={l('Доска')} className={styles.control} value={id??''} onChange={e=>choose(Number(e.target.value))}>
    {list.value?.map(b=><option key={b.id} value={b.id}>{b.name}</option>)}</select>
    <Button onClick={()=>create(true)}>{l('Создать доску')}</Button></div>
    {list.error && <p role="alert">{list.error} <Button onClick={list.refresh}>{l('Повторить')}</Button></p>}
    {id ? <BoardView key={id} id={id} visible={visible} changed={list.refresh}/> : <p>{l(list.pending?'Загрузка…':'Досок пока нет')}</p>}
    {newBoard && <ProjectDialog title={l('Создать доску')} submit={l('Создать')} close={()=>create(false)} onSave={async f=>{
      const board=await save<Option>(url,'POST',{name:requiredText(f,'name',l('Введите название'))});choose(board.id);list.refresh()
    }}><label>{l('Название')}<Input name="name" autoFocus required/></label></ProjectDialog>}
  </>
}
type Action = { kind:'rename'|'delete'|'column'|'remove-column'; column?:Column }
function BoardView({id,visible,changed}:{id:number;visible:number[];changed:()=>void}){
  const {data,local,openTask,refresh}=useProject(), label=useTrackerLabel()
  const l=useText()
  const pid=data.project.id,url=pathFor(pid)+'/boards/'+id
  const loaded=useLoad(useCallback(s=>boardData(pid,id,s),[pid,id,data]))
  const board=loaded.value
  const [action,setAction]=useState<Action>()
  const [move,setMove]=useState<{task:Task;column?:Column;before?:number}>()
  const labels={rename:'Переименовать доску',delete:'Удалить доску',column:'Колонка','remove-column':'Удалить колонку'}
  if (!board) return <p>{loaded.error || l('Загрузка…')} {loaded.error && <Button onClick={loaded.refresh}>{l('Повторить')}</Button>}</p>
  return <><div className={styles.actions}><Button onClick={()=>setAction({kind:'column'})}>{l('Добавить колонку')}</Button>
    <Button onClick={()=>setAction({kind:'rename'})}>{l(labels.rename)}</Button><Button onClick={()=>setAction({kind:'delete'})}>{l(labels.delete)}</Button></div>
    <div className={styles.board}>{board.columns.map(c=><section className={styles.column} key={c.id} onDragOver={e=>e.preventDefault()} onDrop={e=>{
      e.preventDefault();const task=data.tasks.find(t=>t.id===Number(e.dataTransfer.getData('text/plain')));if(task)setMove({task,column:c})
    }}><div className="columnHeader"><strong>{c.name}</strong><span>{c.tasks.filter(t=>visible.includes(t.id)).length}</span></div>
      {c.tasks.filter(t=>visible.includes(t.id)).map(task=><article className="taskCard" key={task.id} draggable onDragStart={e=>e.dataTransfer.setData('text/plain',String(task.id))}
        onDrop={e=>{e.preventDefault();e.stopPropagation();const source=data.tasks.find(t=>t.id===Number(e.dataTransfer.getData('text/plain')));if(source && source.id!==task.id)setMove({task:source,column:c,before:task.id})}}>
        <div className="taskKey">{task.key}</div><button className="taskLink taskTitle" onClick={()=>openTask(task.id)}>{task.title}</button>
        <div className="taskMeta">{label(data.types.find(t=>t.id===task.task_type_id)?.name)} · {label(data.priorities.find(p=>p.id===task.priority_id)?.name)}</div>
        <div className="taskFooter">{local.members.find(m=>m.id===local.taskLinks[task.key]?.assignee)?.name ?? '—'} · {task.due_date??'—'}</div>
        <Button onClick={()=>setMove({task})}>{l('Переместить')}</Button></article>)}
      {data.tasks.some(task=>!c.tasks.some(t=>t.id===task.id)) && <label>{l('Добавить задачу')} <select className={styles.control} value="" onChange={e=>{
        const task=data.tasks.find(t=>t.id===Number(e.target.value));if(task)setMove({task,column:c})
      }}><option value="">—</option>{data.tasks.filter(task=>!c.tasks.some(t=>t.id===task.id)).map(t=><option key={t.id} value={t.id}>{t.key} · {t.title}</option>)}</select></label>}
      <Button onClick={()=>setAction({kind:'column',column:c})}>{l('Настроить колонку')}</Button>
      <Button onClick={()=>setAction({kind:'remove-column',column:c})}>{l('Удалить колонку')}</Button>
    </section>)}</div>
    {action && <ProjectDialog title={l(labels[action.kind])} submit={l(action.kind.includes('delete')||action.kind==='remove-column'?'Удалить':'Сохранить')} close={()=>setAction(undefined)} onSave={async f=>{
      const c=action.column
      if(action.kind==='delete'){await save(url,'DELETE');changed();return}
      if(action.kind==='remove-column') await save(url+'/columns/'+c!.id,'DELETE')
      else if(action.kind==='rename'){await save(url,'PUT',{name:requiredText(f,'name',l('Введите название'))});changed()}
      else await save(url+'/columns'+(c?'/'+c.id:''),c?'PUT':'POST',{name:requiredText(f,'name',l('Введите название')),position:Number(f.get('position')),status_ids:f.getAll('statuses').map(Number)})
      loaded.refresh()
    }}>
      {action.kind==='delete' || action.kind==='remove-column' ? <p>{action.column?.name??board.name}</p> : <label>{l('Название')}<Input name="name" required defaultValue={action.kind==='rename'?board.name:action.column?.name}/></label>}
      {action.kind==='column' && <><label>{l('Позиция')}<input name="position" type="number" min="0" defaultValue={action.column?.position??board.columns.length} required/></label>
        <label>{l('Статусы')}<select required name="statuses" multiple defaultValue={action.column?.status_ids.map(String)??[]}>{data.statuses.map(s=><option key={s.id} value={s.id}>{label(s.name)}</option>)}</select></label></>}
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
