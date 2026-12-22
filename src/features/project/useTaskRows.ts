import { formatDate } from "./format";
import { useTrackerLabel } from "../workspaces/trackerLabel";
import { useState } from "react";
import { useSearchParams } from "react-router";
import { useProject } from "./context";
import { useText } from "../workspaces/components/SectionUI";
import type { Task } from "../workspaces/model/tracker";
export function useTaskRows() {
  const { data, local, query } = useProject();
  const l = useText(),
    label = useTrackerLabel();
  const [params, setParams] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [priority, setPriority] = useState("");
  const [type, setType] = useState("");
  const module = params.get("module") ?? "";
  function setModule(value: string) {
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (value) next.set("module", value);
        else next.delete("module");
        return next;
      },
      { replace: true },
    );
  }
  const filteredTasks = data.tasks.filter((task) => {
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
  function row(task: Task) {
    const status = data.statuses.find((o) => o.id === task.status_id);
    return {
      id: task.id,
      key: task.key,
      title: task.title,
      status: status?.category ?? "todo",
      statusLabel: label(status?.name),
      priority: data.priorities.find((o) => o.id === task.priority_id)?.name,
      dueDate: formatDate(task.due_date),
      estimate: task.estimate_seconds,
      moduleName: data.modules.find((m) => m.id === task.module_id)?.name,
      taskType: label(
        data.types.find((type) => type.id === task.task_type_id)?.name,
      ),
      checks: local.checks?.[task.key] ?? [],
    };
  }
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
        ...data.statuses.map((s) => ({
          value: String(s.id),
          label: label(s.name),
        })),
      ],
      totalEstimate: filteredTasks.reduce(
        (n, t) => n + (t.estimate_seconds ?? 0),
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
}
