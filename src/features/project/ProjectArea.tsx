import { TrackerError } from '../workspaces/tracker'
import { Skeleton } from './Skeleton'
import './projectScreens.scss'
import { recentProjectKey } from './ProjectRedirect'
import { useCallback, useEffect } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router'
import ProjectDetail from '../../ProjectPages/ProjectDetailPage/ProjectDetailPage'
import ProjectBoard from '../../ProjectPages/ProjectTaskBoardPage/ProjectTaskBoardPage'
import ProjectList from '../../ProjectPages/ProjectTasksPage/ProjectTasksPage'
import ProjectModules from '../../ProjectPages/ProjectModulesPage/ProjectModulesPage'
import ProjectTime from '../../ProjectPages/ProjectTimePage/ProjectTimePage'
import { projectData } from './api'
import { ProjectContext } from './context'
import { TaskEditor } from './TaskEditor'
import { TaskView } from './TaskView'
import { WorklogDialog } from './WorklogDialog'
import { useLoad } from './useLoad'
import { useText } from '../workspaces/SectionUI'
import type { UpdateData,WorkspaceData } from '../workspaces/workspaceData'
import Button from '../../ui/atoms/button/Button'

const views={ overview:ProjectDetail, board:ProjectBoard, list:ProjectList, modules:ProjectModules, time:ProjectTime }
type Props={ id:number; tab:string; fullId?:number; workspace:string; query:string; local:WorkspaceData; update:UpdateData }
export function ProjectArea({ id,tab,fullId,workspace,query,local,update }:Props){
  const l=useText()
  const load=useLoad(useCallback(async signal=>{
    try { return await projectData(id,signal) }
    catch(error) {
      if(signal.aborted) throw error
      throw new Error(error instanceof TrackerError && error.statusCode===404
        ? 'Проект не найден.' : 'Не удалось загрузить проект. Проверьте подключение к Tracker.', {cause:error})
    }
  },[id]))
  const [params,setParams]=useSearchParams()
  const navigate=useNavigate()
  const base=workspace+'/projects/'+id
  const data=load.value
  useEffect(()=>{
    if (data) sessionStorage.setItem(recentProjectKey,base)
  },[base,data])
  if (!data && !load.error) return <Skeleton rows={5}/>
  if (!data) return <section role={load.error?'alert':'status'}>{load.error || l('Загрузка…')} {load.error && <><Button onClick={load.refresh}>{l('Повторить')}</Button> <Link to={workspace+'/projects'}>{l('Проекты')}</Link></>}</section>
  const View=views[tab as keyof typeof views]
  if (!View && tab!=='task') return <Navigate to={base+'/overview'} replace/>
  const modal=params.get('dialog')
  const taskId=fullId || Number(params.get('task'))
  const task=data.tasks.find(t=>t.id===taskId)
  function show(dialog:string,task?:number){
    const next=new URLSearchParams(params); next.set('dialog',dialog)
    if(task) next.set('task',String(task)); else next.delete('task')
    setParams(next)
  }
  function close(){const next=new URLSearchParams(params);next.delete('dialog');next.delete('task');setParams(next,{replace:true})}
  function refresh(){load.refresh()}
  return <ProjectContext.Provider value={{data,local,update,workspace,base,query,refresh,createTask:()=>show('new'),
    openTask:id=>show('preview',id),editTask:id=>show('edit',id),logTime:id=>show('time',id)}}>
    {load.error && <p role="alert">{load.error} <Button onClick={load.refresh}>{l('Повторить')}</Button></p>}
    {tab==='task' ? (task ? <div className="projectScreen"><main className="mainContent"><TaskView task={task} full close={()=>navigate(base+'/list')} /></main></div> : <p>{l('Задача не найдена')} <Link to={base+'/list'}>{l('Список')}</Link></p>) : <View />}
    {modal==='preview' && task && <TaskView task={task} close={close} />}
    {(modal==='new' || modal==='edit' && task) && <TaskEditor data={data} local={local} update={update} task={modal==='edit'?task:undefined} saved={refresh} close={close}/>}
    {modal==='time' && <WorklogDialog id={id} tasks={data.tasks} taskId={taskId} saved={refresh} close={close}/>}
  </ProjectContext.Provider>
}
