import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router'
import { AppstoreOutlined, CheckSquareOutlined, FolderOutlined, LogoutOutlined, MenuFoldOutlined, MenuUnfoldOutlined, MoonOutlined, SunOutlined } from '@ant-design/icons'
import './SideMenu.scss'

type Props = {
  overview?: { name: string; projects: {id:number; name:string}[]; open:(id:number)=>void; base:string; section:string }
  isDark:boolean
  onToggleTheme:()=>void
}
export default function SideMenu({overview,isDark,onToggleTheme}:Props) {
  const navigate=useNavigate()
  const [collapsed,setCollapsed]=useState(()=>localStorage.getItem('hedgehog.sidebar')==='compact')
  if (!overview) return null
  const {base,name,projects}=overview
  const toggleLabel=collapsed?'Развернуть меню':'Свернуть меню'
  const links=[
    {path:'',label:'Обзор',icon:<AppstoreOutlined/>},
    {path:'/my-tasks',label:'Мои задачи',icon:<CheckSquareOutlined/>},
    {path:'/projects',label:'Проекты',icon:<FolderOutlined/>},
  ]
  return <aside className={'demoSidebar'+(collapsed?' compact':'')}>
    <div className="sideBrand"><strong>{collapsed?'H':'Hedgehog PM'}</strong>
      <button aria-label={toggleLabel} title={toggleLabel} aria-expanded={!collapsed} onClick={()=>{
        localStorage.setItem('hedgehog.sidebar',collapsed?'expanded':'compact');setCollapsed(!collapsed)
      }}>{collapsed?<MenuUnfoldOutlined/>:<MenuFoldOutlined/>}</button></div>
    {!collapsed && <div className="sideSpace"><small>Рабочее пространство</small><strong>{name}</strong></div>}
    <nav aria-label="Рабочее пространство">{links.map(item=><NavLink end={!item.path} key={item.label} to={base+item.path} title={item.label} aria-label={item.label}>
      {item.icon}{!collapsed && item.label}</NavLink>)}</nav>
    {!collapsed && projects.length>0 && <div className="sideProjects"><small>Проекты</small>{projects.map(p=><NavLink key={p.id} to={base+'/projects/'+p.id+'/overview'}>{p.name}</NavLink>)}</div>}
    <footer><button onClick={onToggleTheme} aria-label="Сменить тему" title="Сменить тему">{isDark?<MoonOutlined/>:<SunOutlined/>}{!collapsed && (isDark?'Тёмная тема':'Светлая тема')}</button>
      <button onClick={()=>navigate('/sign-in')} title="Выйти" aria-label="Выйти"><LogoutOutlined/>{!collapsed && 'Выйти'}</button></footer>
  </aside>
}
