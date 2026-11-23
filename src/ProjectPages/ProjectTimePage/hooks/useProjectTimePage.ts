import { formatDate, duration } from '../../../features/project/format'
import { useCallback,useState } from 'react'
import { useProject } from '../../../features/project/context'
import { projectTime } from '../../../features/project/api'
import { useLoad } from '../../../features/project/useLoad'
import { useText } from '../../../features/workspaces/SectionUI'

export function useProjectTimePage(){
  const ctx=useProject(), l=useText()
  const {project,tasks}=ctx.data
  const logs=useLoad(useCallback(s=>projectTime(project.id,tasks,s),[project.id,tasks]))
  const [searchQuery,setSearchQuery]=useState('')
  const [selectedMember,setSelectedMember]=useState('all')
  const [selectedPeriod,setSelectedPeriod]=useState('all')
  const now=new Date(),start=new Date(now)
  start.setHours(0,0,0,0); start.setDate(start.getDate()-(start.getDay()+6)%7)
  const end=new Date(start);end.setDate(end.getDate()+7)
  if(selectedPeriod==='last'){end.setTime(start.getTime());start.setDate(start.getDate()-7)}
  const rows=(logs.value??[]).filter(entry=>{
    const when=new Date(entry.started_at)
    return (selectedPeriod==='all'||when>=start&&when<end) && [searchQuery,ctx.query].every(q=>(entry.task.key+' '+entry.task.title).toLowerCase().includes(q.trim().toLowerCase()))
    && (selectedMember==='all'||ctx.local.logAuthors?.[entry.task.key+':'+entry.id]===selectedMember)
  })
  const sum=(items:typeof rows)=>duration(items.reduce((n,e)=>n+e.time_spent_seconds,0))
  const TIME_STATS=[{label:l('Всего'),value:sum(rows),subtext:l('По выбранным фильтрам')},{label:l('Мои записи'),value:sum(rows.filter(r=>ctx.local.logAuthors?.[r.task.key+':'+r.id]==='self')),subtext:''},
    {label:l('Оценка, ч'),value:duration(tasks.reduce((n,t)=>n+(t.estimate_seconds??0),0)),subtext:project.name}]
  const totals=new Map<number,{id:number; title:string; seconds:number; count:number}>()
  for(const entry of rows) {
    const task=entry.task
    const total=totals.get(task.id) ?? {id:task.id,title:task.key+' · '+task.title,seconds:0,count:0}
    total.seconds+=entry.time_spent_seconds
    total.count++
    totals.set(task.id,total)
  }
  const byTask=[...totals.values()].sort((a,b)=>b.seconds-a.seconds)
  return { logs,state:{byTask,TIME_STATS,searchQuery,selectedMember,selectedPeriod,
    PERIOD_OPTIONS:[{value:'all',label:l('За всё время')},{value:'week',label:l('Текущая неделя')},{value:'last',label:l('Прошлая неделя')}],
    MEMBER_OPTIONS:[{value:'all',label:l('Все участники')},...ctx.local.members.map(m=>({value:m.id,label:m.name}))],
    filteredLogs:rows.map(entry=>({id:entry.task.key+':'+entry.id,entry,taskTitle:entry.task.key+' · '+entry.task.title,member:ctx.local.members.find(m=>m.id===ctx.local.logAuthors?.[entry.task.key+':'+entry.id])?.name??'—',
      date:formatDate(entry.started_at,true),duration:duration(entry.time_spent_seconds),comment:entry.comment??''}))},functions:{setSearchQuery,setSelectedMember,setSelectedPeriod}}
}
