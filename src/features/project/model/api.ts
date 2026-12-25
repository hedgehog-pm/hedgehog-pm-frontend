import {
  mapLimited,
  pages,
  readPages,
  type Page,
  request,
  type Option,
  type Project,
  type Task,
  type Worklog,
  type Status,
} from "../../workspaces/model/tracker";

export type ProjectModule = Option & {
  project_id: number;
  tasks_total: number;
  tasks_done: number;
};
export type ProjectSummary = {
  tasks_total: number;
  tasks_open: number;
  tasks_due_soon: number;
  tasks_overdue: number;
  total_time_spent_seconds: number;
  total_estimate_seconds: number | null;
  upcoming_tasks: Pick<
    Task,
    "id" | "key" | "title" | "status_id" | "priority_id" | "due_date"
  >[];
};
export const pathFor = (id: number) => "/projects/" + id;
export function save<T>(
  path: string,
  method: "POST" | "PUT" | "DELETE",
  body?: unknown,
) {
  return request<T>(path, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: JSON.stringify(body),
  });
}
export async function projectData(id: number, signal: AbortSignal) {
  const base = pathFor(id);
  const [project, tasks, modules, statuses, types, priorities] =
    await Promise.all([
      request<Project>(base, { signal }),
      pages<Task>(base + "/tasks", signal),
      pages<ProjectModule>(base + "/modules", signal),
      request<{ items: Status[] }>(base + "/statuses", { signal }),
      request<{ items: Option[] }>(base + "/task-types", { signal }),
      request<{ items: Option[]; default_priority_id: number }>(
        base + "/priorities",
        { signal },
      ),
    ]);
  return {
    project,
    tasks,
    modules,
    statuses: statuses.items,
    types: types.items,
    priorities: priorities.items,
    defaultPriority: priorities.default_priority_id,
  };
}
export type ProjectData = Awaited<ReturnType<typeof projectData>>;
export type Column = Option & { position: number; status_ids: number[] };
export type Board = Option & { columns: Column[] };
export async function boardData(
  project: number,
  boardId: number,
  signal: AbortSignal,
  filters = "",
) {
  const base = pathFor(project) + "/boards/" + boardId;
  const board = await request<Board>(base, { signal });
  const columns = await mapLimited(
    board.columns,
    async (col) => {
      const items = await pages<Task>(
        base + "/columns/" + col.id + "/tasks",
        signal,
        filters,
      );
      return { ...col, tasks: items };
    },
    signal,
  );
  return { ...board, columns: columns.sort((a, b) => a.position - b.position) };
}
export type ProjectWorklog = Worklog & { task_key: string; task_title: string };
type Group = Pick<
  ProjectWorklog,
  "task_id" | "task_key" | "task_title" | "time_spent_seconds"
> & { worklogs_count: number };
type TimePage<T> = Page<T> & {
  total_time_spent_seconds: number;
  total_estimate_seconds: number | null;
};

export async function projectTime(
  id: number,
  grouped: boolean,
  filters: string,
  signal: AbortSignal,
) {
  const url = pathFor(id) + "/worklogs";
  if (grouped) {
    const page = await readPages<Group, TimePage<Group>>(
      url + "/by-task",
      signal,
      filters,
    );
    return {
      ...page,
      rows: [],
      byTask: page.items.map((r) => ({
        id: r.task_id,
        title: r.task_key + " · " + r.task_title,
        seconds: r.time_spent_seconds,
        count: r.worklogs_count,
      })),
    };
  }
  const page = await readPages<ProjectWorklog, TimePage<ProjectWorklog>>(
    url,
    signal,
    filters,
  );
  return {
    ...page,
    byTask: [],
    rows: page.items.map((r) => ({
      entry: {
        ...r,
        task: { id: r.task_id, key: r.task_key, title: r.task_title },
      },
    })),
  };
}
