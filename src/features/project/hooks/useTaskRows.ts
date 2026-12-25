import { formatDate } from "../model/format";
import { useTrackerLabel } from "../../workspaces/trackerLabel";
import { useState } from "react";
import { useSearchParams } from "react-router";
import { useProject } from "../model/context";
import { useText } from "../../workspaces/components/SectionUI";
import type { Task } from "../../workspaces/model/tracker";

export const useTaskRows = () => {
  const { data, local, query } = useProject();
  const l = useText();
  const label = useTrackerLabel();

  const [params, setParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [priority, setPriority] = useState("");
  const [type, setType] = useState("");
  const module = params.get("module") ?? "";

  const setModule = (value: string) => {
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (value) next.set("module", value);
        else next.delete("module");
        return next;
      },
      { replace: true },
    );
  };

  const filteredTasks = data.tasks.filter((task: any) => {
    const haystack = (task.key + " " + task.title).toLocaleLowerCase();
    return (
      [searchQuery, query].every((q) =>
        haystack.includes(q.trim().toLocaleLowerCase()),
      ) &&
      (selectedStatus === "all" || Number(selectedStatus) === task.status_id) &&
      (!priority || task.priority_id === Number(priority)) &&
      (!type || task.task_type_id === Number(type)) &&
      (!params.has("module") || Number(params.get("module")) === task.module_id)
    );
  });

  const row = (task: Task) => {
    const status = data.statuses.find((o: any) => o.id === task.status_id);

    return {
      id: task.id,
      key: task.key,
      title: task.title,
      status: status?.category ?? "todo",
      statusLabel: label(status?.name),
      priority: data.priorities.find((o: any) => o.id === task.priority_id)
        ?.name,
      dueDate: formatDate(task.due_date),
      rawDueDate: task.due_date, 
      estimate: task.estimate_seconds,
      moduleName: data.modules.find((m: any) => m.id === task.module_id)?.name,
      taskType: label(
        data.types.find((type: any) => type.id === task.task_type_id)?.name,
      ),
      checks: local.checks?.[task.key] ?? [],
    };
  };

  return {
    row,
    state: {
      priority,
      type,
      module,
      searchQuery,
      selectedStatus,
      filteredTasks: filteredTasks.map(row),
      STATUS_OPTIONS: [
        { value: "all", label: l("Все статусы") },
        ...data.statuses.map((s: any) => ({
          value: String(s.id),
          label: label(s.name),
        })),
      ],
      totalEstimate: filteredTasks.reduce(
        (n: any, t: any) => n + (t.estimate_seconds ?? 0),
        0,
      ),
    },
    functions: {
      setPriority,
      setType,
      setModule,
      setSearchQuery,
      setSelectedStatus,
    },
  };
};
