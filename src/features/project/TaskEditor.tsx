import { useTrackerLabel } from '../workspaces/trackerLabel'
import { Input } from 'antd'
import { ProjectDialog, requiredText } from './ProjectDialog'
import { pathFor,save,type ProjectData } from './api'
import { useText } from '../workspaces/SectionUI'
import { type Task } from '../workspaces/tracker'
import { type UpdateData,type WorkspaceData } from '../workspaces/workspaceData'
import styles from './Project.module.scss'

type Props = { data:ProjectData; task?:Task; local:WorkspaceData; update:UpdateData; close:()=>void; saved:(task:Task)=>void }
export function TaskEditor({ data,task,local,update,close,saved }:Props) {
  const l=useText(), label=useTrackerLabel()
  const options=(items:{ id:number; name:string }[], catalog=false)=>items.map(o=><option key={o.id} value={o.id}>{catalog?label(o.name):o.name}</option>)
  return <ProjectDialog width={920} title={l(task?'Редактировать задачу':'Новая задача')} subtitle={data.project.name} submit={l(task?'Сохранить':'Создать задачу')} close={close} onSave={async fields=>{
    const estimate=String(fields.get('estimate')??'')
    const values={ title:requiredText(fields,'title',l('Введите название')),description:String(fields.get('description')??''),
      module_id:Number(fields.get('module')) || null,priority_id:Number(fields.get('priority')),due_date:String(fields.get('due')) || null,
      estimate_seconds:estimate === '' ? null : Math.round(Number(estimate)*3600) }
    const url=pathFor(data.project.id)+'/tasks'
    const result=task ? await save<Task>(url+'/'+task.id,'PUT',values) : await save<Task>(url,'POST',{ ...values,task_type_id:Number(fields.get('type')) })
    update(d=>({ ...d,taskLinks:{ ...d.taskLinks,[result.key]:{ ...d.taskLinks[result.key],...(!task && {created:true}),assignee:String(fields.get('assignee')??'') } } }))
    saved(result)
  }}>
    <label>{l('Название')} *<Input name="title" defaultValue={task?.title} placeholder={l('Что нужно сделать?')} required autoFocus /></label>
    <label>{l('Описание')}<Input.TextArea name="description" defaultValue={task?.description} placeholder={l('Контекст и критерии готовности')} /></label>
    <div className={styles.pair}>
      <label>{l('Тип задачи')}<select name="type" required defaultValue={task?.task_type_id} disabled={!!task}>{options(data.types,true)}</select></label>
      <label>{l('Приоритет')}<select name="priority" required defaultValue={task?.priority_id ?? data.defaultPriority}>{options(data.priorities,true)}</select></label>
      <label>{l('Исполнитель')}<select name="assignee" defaultValue={task ? local.taskLinks[task.key]?.assignee ?? '' : 'self'}><option value="">—</option>
        {local.members.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select><small className={styles.meta}>Назначение сохраняется в этом браузере.</small></label>
      <label>{l('Модуль')}<select name="module" defaultValue={task?.module_id ?? ''}><option value="">—</option>{options(data.modules)}</select></label>
      <label>{l('Оценка, ч')}<input type="number" min="0" max="596523" step="any" name="estimate" defaultValue={task?.estimate_seconds == null ? '' : task.estimate_seconds/3600} /></label>
      <label>{l('Срок')}<input type="date" name="due" defaultValue={task?.due_date ?? ''} /></label>
    </div>
  </ProjectDialog>
}
