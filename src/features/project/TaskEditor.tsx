import { ProjectDateField } from './ProjectDateField'
import { ProjectSelect } from './ProjectSelect'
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
  const options=(items:{ id:number; name:string }[], catalog=false)=>items.map(o=>({value:String(o.id),label:catalog?label(o.name):o.name}))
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
      <label>{l('Тип задачи')}<ProjectSelect name="type" label="Тип задачи" required options={options(data.types,true)} initial={task && String(task.task_type_id)} disabled={!!task}/></label>
      <label>{l('Приоритет')}<ProjectSelect name="priority" label="Приоритет" required options={options(data.priorities,true)} initial={String(task?.priority_id ?? data.defaultPriority)}/></label>
      <label>{l('Исполнитель')}<ProjectSelect name="assignee" label="Исполнитель" initial={task ? local.taskLinks[task.key]?.assignee ?? '' : 'self'}
        options={[{value:'',label:'Без исполнителя'},...local.members.map(m=>({value:m.id,label:m.name}))]}/>
        <small className={styles.meta}>Назначение сохраняется в этом браузере.</small></label>
      <label>{l('Модуль')}<ProjectSelect name="module" label="Модуль" initial={String(task?.module_id ?? '')} options={[{value:'',label:'Без модуля'},...options(data.modules)]}/></label>
      <label>{l('Оценка, ч')}<input type="number" min="0" max="596523" step="any" name="estimate" defaultValue={task?.estimate_seconds == null ? '' : task.estimate_seconds/3600} /></label>
      <label>{l('Срок')}<ProjectDateField name="due" label="Срок" initial={task?.due_date}/></label>
    </div>
  </ProjectDialog>
}
