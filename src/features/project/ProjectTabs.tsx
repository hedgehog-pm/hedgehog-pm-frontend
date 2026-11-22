import { NavLink } from 'react-router'
import { useTranslation } from 'react-i18next'
import { useProject } from './context'
const tabs=[['overview','overview'],['board','board'],['list','list'],['modules','modules'],['wiki','Wiki'],['time','time'],['members','members'],['settings','settings']]
export function ProjectTabs(){
  const { base }=useProject()
  const { t }=useTranslation()
  return <nav className="tabsNav">{tabs.map(([path,label])=><NavLink key={path} to={base+'/'+path}
    className={({isActive})=>'tabItem'+(isActive?' tabItemActive':'')}>{t(label)}</NavLink>)}</nav>
}
