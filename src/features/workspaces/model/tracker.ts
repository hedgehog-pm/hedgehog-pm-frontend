export type Project = { id: number; key: string; name: string };
export type Task = {
  id: number;
  key: string;
  title: string;
  module_id: number | null;
  task_type_id: number;
  estimate_seconds: number | null;
  status_id: number;
  priority_id: number;
  due_date: string | null;
  description: string;
  created_at?: string;
  updated_at: string;
};
export type Status = {
  id: number;
  name: string;
  category: "todo" | "in_progress" | "done";
};
export type Worklog = {
  id: number;
  task_id: number;
  comment: string | null;
  started_at: string;
  time_spent_seconds: number;
};
export type Page<T> = { items: T[]; limit: number; offset: number };

const base = (import.meta.env.VITE_TRACKER_API_URL ?? "/api").replace(
  /\/+$/,
  "",
);

export class TrackerError extends Error {
  readonly statusCode: number;
  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
  }
}

export async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(base + path, options);
  if (!response.ok) {
    const payload = await response.json().catch(() => ({}));
    throw new TrackerError(
      response.status,
      payload?.error ?? response.statusText,
    );
  }
  if (response.status === 204) return undefined as T;
  return response.json();
}

export async function readPages<T, P extends Page<T> = Page<T>>(
  path: string,
  signal: AbortSignal,
  filters = "",
) {
  const query = new URLSearchParams(filters);
  query.set("limit", "200");
  const items: T[] = [];
  let first: P | undefined;
  for (;;) {
    query.set("offset", String(items.length));
    const page = await request<P>(path + "?" + query, { signal });
    if (
      !Array.isArray(page.items) ||
      !Number.isInteger(page.limit) ||
      page.limit < 1 ||
      page.offset !== items.length
    )
      throw new Error("Invalid Tracker page");
    first ??= page;
    items.push(...page.items);
    if (page.items.length < page.limit) return { ...first, items };
  }
}

export async function pages<T>(
  path: string,
  signal: AbortSignal,
  filters = "",
) {
  return (await readPages<T>(path, signal, filters)).items;
}

export const projects = (signal: AbortSignal) =>
  pages<Project>("/projects", signal);
export function createProject(key: string, name: string) {
  return request<Project>("/projects", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ key, name }),
  });
}

export async function projectSummary(project: Project, signal: AbortSignal) {
  const path = "/projects/" + project.id;
  const [tasks, statuses] = await Promise.all([
    pages<Task>(path + "/tasks", signal),
    request<{ items: Status[] }>(path + "/statuses", { signal }),
  ]);
  const finished = new Set(
    statuses.items
      .filter((item) => item.category === "done")
      .map((item) => item.id),
  );
  return {
    project,
    tasks,
    statuses: statuses.items,
    done: tasks.filter((task) => finished.has(task.status_id)).length,
  };
}
export type Summary = Awaited<ReturnType<typeof projectSummary>>;

export async function weeklyTime(
  projectId: number,
  start: Date,
  end: Date,
  signal: AbortSignal,
) {
  const query = new URLSearchParams({
    from: start.toISOString(),
    to: end.toISOString(),
    limit: "1",
  });
  const result = await request<{ total_time_spent_seconds: number }>(
    "/projects/" + projectId + "/worklogs?" + query,
    { signal },
  );
  return result.total_time_spent_seconds;
}

// Limit concurrent requests even when the Tracker contains many projects or tasks.
export async function mapLimited<T, R>(
  items: T[],
  read: (item: T) => Promise<R>,
  signal: AbortSignal,
) {
  const results: R[] = new Array(items.length);
  let next = 0;
  async function worker() {
    while (next < items.length) {
      signal.throwIfAborted();
      const index = next++;
      results[index] = await read(items[index]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(4, items.length) }, worker));
  return results;
}

export type Option = { id: number; name: string };
export function taskOptions(
  projectId: number,
  kind: "priorities" | "task-types",
  signal: AbortSignal,
) {
  return request<{ items: Option[] }>("/projects/" + projectId + "/" + kind, {
    signal,
  });
}
export function createTask(
  projectId: number,
  input: {
    title: string;
    task_type_id: number;
    description: string;
    due_date: string | null;
  },
) {
  return request<Task>("/projects/" + projectId + "/tasks", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
}

export type Transition = Option & { to: Status };
export function taskTransitions(
  project: number,
  task: number,
  signal: AbortSignal,
) {
  return request<{ items: Transition[] }>(
    "/projects/" + project + "/tasks/" + task + "/transitions",
    { signal },
  );
}
export function changeTaskStatus(
  project: number,
  task: number,
  transition: number,
) {
  return request<Task>(
    "/projects/" + project + "/tasks/" + task + "/transitions",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ transition_id: transition }),
    },
  );
}
