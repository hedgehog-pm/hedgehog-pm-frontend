import { ProjectTabs } from '../../features/project/ProjectTabs'
import { useProject } from '../../features/project/context'
import { useTranslation } from "react-i18next";
import "./ProjectModulesPage.scss";
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { Input } from 'antd'
import { ProjectDialog,requiredText } from '../../features/project/ProjectDialog'
import { pathFor,save } from '../../features/project/api'
import { useText } from '../../features/workspaces/SectionUI'
import Title from "../../ui/atoms/typography/Title";
import Button from "../../ui/atoms/button/Button";
import ProjectModuleItem from "./components/ProjectModuleItem";

const ProjectModulesPage = () => {
  const { t } = useTranslation();
  const l=useText(), navigate=useNavigate()
  const [editing,edit]=useState<number>()
  const [deleting,remove]=useState(false)
  const ctx = useProject();

  const module=ctx.data.modules.find(m=>m.id===editing)
  const url=pathFor(ctx.data.project.id)+'/modules'+(module?'/'+module.id:'')
  return (
    <div className="pageWrapper projectScreen projectModules">
      <main className="mainContent">
        <div className="titleRow">
          <div className="titleColumn">
            <Title level={2} className="pageTitle">
              {t("projectModules")}
            </Title>
            <span className="pageSubtitle">{t("descriptionModule")}</span>
          </div>
          <Button
            variant="secondary"
            htmlType="submit"
            className="createButton" onClick={()=>edit(0)}
          >
            {t("createModule")}
          </Button>
        </div>
        <ProjectTabs />
        <div className="modulesList">
          {ctx.data.modules.map(module=>{
            const tasks=ctx.data.tasks.filter(t=>t.module_id===module.id)
            const done=tasks.filter(t=>ctx.data.statuses.some(s=>s.id===t.status_id && s.category==='done')).length
            return <ProjectModuleItem key={module.id} name={module.name} done={done} total={tasks.length} open={()=>navigate(ctx.base+'/list?module='+module.id)} edit={()=>edit(module.id)}/>
          })}
        </div>
        {!ctx.data.modules.length && <p>{l('Модулей пока нет')}</p>}
        {editing!==undefined && <ProjectDialog danger={deleting} title={l(deleting?'Удалить модуль':module?'Редактировать модуль':'Создать модуль')} submit={l(deleting?'Удалить':'Сохранить')} close={()=>{edit(undefined);remove(false)}} onSave={async f=>{
          if(deleting) await save(url,'DELETE')
          else await save(url,module?'PUT':'POST',{name:requiredText(f,'name',l('Введите название'))})
          ctx.refresh()
        }}>{deleting?<p>{module?.name}</p>:<label>{l('Название')}<Input name="name" required defaultValue={module?.name}/></label>}
          {module&&!deleting&&<Button variant="error" disabled={ctx.data.tasks.some(t=>t.module_id===module.id)} title="Удалить можно только пустой модуль" onClick={()=>remove(true)}>{l('Удалить модуль')}</Button>}
        </ProjectDialog>}
      </main>
    </div>
  );
};

export default ProjectModulesPage;
