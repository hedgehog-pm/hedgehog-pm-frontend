import { useTrackerLabel } from '../workspaces/trackerLabel'
import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { useProject } from './context'
import { useText } from '../workspaces/SectionUI'
import type { Task } from '../workspaces/tracker'
export function useTaskRows(){
  const {data,local,query}=useProject()
  const l=useText(), label=useTrackerLabel()
  const [params]=useSearchParams()
  const [searchQuery,setSearchQuery]=useState('')
  const [selectedStatus,setSelectedStatus]=useState('all')
  const [selectedAssignee,setSelectedAssignee]=useState('all')
  const filteredTasks=data.tasks.filter(task=>{
    const haystack=(task.key+' '+task.title).toLocaleLowerCase()
    return [searchQuery,query].every(q=>haystack.includes(q.trim().toLocaleLowerCase())) &&
      (selectedStatus==='all'||Number(selectedStatus)===task.status_id) &&
      (selectedAssignee==='all'||selectedAssignee===local.taskLinks[task.key]?.assignee) &&
      (!params.has('module')||Number(params.get('module'))===task.module_id)
  })
  function row(task:Task){
    const status=data.statuses.find(o=>o.id===task.status_id)
    return {id:task.id,key:task.key,title:task.title,status:status?.category??'todo',statusLabel:label(status?.name),
      priority:label(data.priorities.find(o=>o.id===task.priority_id)?.name),assignee:local.members.find(m=>m.id===local.taskLinks[task.key]?.assignee)?.name??'—',
      dueDate:task.due_date??'—',estimateHours:(task.estimate_seconds??0)/3600}
  }
  return { row,state:{ searchQuery,selectedStatus,selectedAssignee,filteredTasks:filteredTasks.map(row),
    STATUS_OPTIONS:[{value:'all',label:l('Все статусы')},...data.statuses.map(s=>({value:String(s.id),label:label(s.name)}))],
    ASSIGNEE_OPTIONS:[{value:'all',label:l('Исполнитель')},...local.members.map(m=>({value:m.id,label:m.name}))],
    totalHours:filteredTasks.reduce((n,t)=>n+(t.estimate_seconds??0),0)/3600 },
    functions:{setSearchQuery,setSelectedStatus,setSelectedAssignee}}
}
