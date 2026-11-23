import { Input } from 'antd'
import { useProject } from './context'
import { useTrackerLabel } from '../workspaces/trackerLabel'
import type { useTaskRows } from './useTaskRows'

export function TaskFilters({state,functions}:ReturnType<typeof useTaskRows>) {
  const {data}=useProject(), label=useTrackerLabel()
  const filters=[
    {name:'Статус',value:state.selectedStatus,set:functions.setSelectedStatus,options:state.STATUS_OPTIONS},
    {name:'Исполнитель',value:state.selectedAssignee,set:functions.setSelectedAssignee,options:state.ASSIGNEE_OPTIONS},
    {name:'Модуль',value:state.module,set:functions.setModule,options:[{value:'',label:'Все модули'},...data.modules.map(o=>({value:String(o.id),label:o.name}))]},
    {name:'Приоритет',value:state.priority,set:functions.setPriority,options:[{value:'',label:'Все приоритеты'},...data.priorities.map(o=>({value:String(o.id),label:label(o.name)}))]},
    {name:'Тип задачи',value:state.type,set:functions.setType,options:[{value:'',label:'Все типы'},...data.types.map(o=>({value:String(o.id),label:label(o.name)}))]},
  ]
  const active=state.searchQuery || filters.some(f=>f.value!==f.options[0].value)
  return <section className="taskFilters" aria-label="Фильтры задач">
    <Input type="search" allowClear placeholder="Поиск по ключу или названию" aria-label="Поиск задач" value={state.searchQuery} onChange={e=>functions.setSearchQuery(e.target.value)}/>
    {filters.map(f=><select key={f.name} aria-label={f.name} value={f.value} onChange={e=>f.set(e.target.value)}>
      {f.options.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}</select>)}
    {active && <button type="button" onClick={()=>{functions.setSearchQuery('');filters.forEach(f=>f.set(f.options[0].value))}}>Сбросить</button>}
  </section>
}
