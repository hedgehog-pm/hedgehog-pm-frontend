import { FilterOutlined, SearchOutlined } from "@ant-design/icons";
import { useState, type ReactNode } from "react";
import Button from "../../../../ui/atoms/button/Button";
import Input from "../../../../ui/atoms/input/Input";
import { useText } from "../../../workspaces/components/SectionUI";
import { useTrackerLabel } from "../../../workspaces/trackerLabel";
import { useProject } from "../../model/context";
import { ProjectSelect } from "../../ProjectSelect";
import type { useTaskRows } from "../../hooks/useTaskRows";

export const TaskFilters = ({
  state,
  functions,
  actions,
}: ReturnType<typeof useTaskRows> & { actions?: ReactNode }) => {
  const { data } = useProject();
  const label = useTrackerLabel();
  const l = useText();
  const [expanded, setExpanded] = useState(false);

  const filters = [
    {
      name: l("Модуль"),
      value: state.module,
      set: functions.setModule,
      options: [
        { value: "", label: l("Все модули") },
        ...data.modules.map((o) => ({
          value: String(o.id),
          label: o.name,
        })),
      ],
    },
    {
      name: l("Приоритет"),
      value: state.priority,
      set: functions.setPriority,
      options: [
        { value: "", label: l("Все приоритеты") },
        ...data.priorities.map((o) => ({
          value: String(o.id),
          label: label(o.name),
        })),
      ],
    },
    {
      name: l("Тип задачи"),
      value: state.type,
      set: functions.setType,
      options: [
        { value: "", label: l("Все типы") },
        ...data.types.map((o) => ({
          value: String(o.id),
          label: label(o.name),
        })),
      ],
    },
  ];

  const active = filters.filter((f) => f.value !== f.options[0].value).length;
  
  function reset() {
    functions.setSearchQuery("");
    functions.setSelectedStatus("all");
    filters.forEach((f) => f.set(f.options[0].value));
  }

  return (
    <section className="projectFilters" aria-label={l("Фильтры задач")}>
      <div className="filterLine">
        <Input
          maxLength={200}
          type="search"
          allowClear
          prefix={<SearchOutlined />}
          placeholder={l("Поиск задач")}
          aria-label={l("Поиск задач")}
          value={state.searchQuery}
          onChange={functions.setSearchQuery}
        />
        <ProjectSelect
          label={l("Статус")}
          value={state.selectedStatus}
          onChange={functions.setSelectedStatus}
          options={state.STATUS_OPTIONS}
        />
        <Button
          variant={expanded || active ? "accent" : "secondary"}
          icon={<FilterOutlined />}
          aria-expanded={expanded}
          onClick={() => setExpanded(!expanded)}
        >
          {l("Фильтры")}
          {active > 0 && " · " + active}
        </Button>
        {(active > 0 ||
          state.searchQuery ||
          state.selectedStatus !== "all") && (
          <Button variant="ghost" onClick={reset}>
            {l("Сбросить")}
          </Button>
        )}
        {actions && <div className="filterActions">{actions}</div>}
      </div>
      {expanded && (
        <div className="filterLine extraFilters">
          {filters.map((f) => (
            <ProjectSelect
              key={f.name}
              label={f.name}
              value={f.value}
              onChange={f.set}
              options={f.options}
            />
          ))}
        </div>
      )}
    </section>
  );
};
