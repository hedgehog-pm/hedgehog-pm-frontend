import { FolderOutlined } from '@ant-design/icons'
import Button from '../../../ui/atoms/button/Button'
import '../ProjectModulesPage.scss'

type Props = {name:string; done:number; total:number; open:()=>void; edit:()=>void}
export default function ProjectModuleItem({name,done,total,open,edit}:Props) {
  const percent=total ? Math.round(done*100/total) : 0
  return <article className="moduleItem">
    <div className="moduleTitle"><FolderOutlined/> {name}</div>
    <div className="moduleProgress"><span>Выполнено {done} из {total}</span><strong>{percent}%</strong></div>
    <progress aria-label={'Прогресс модуля '+name} value={done} max={total || 1}/>
    <div className="moduleActions"><Button onClick={open}>Открыть задачи</Button><Button variant="ghost" onClick={edit}>Изменить</Button></div>
  </article>
}
