import { useState } from "react";

export const selfId = "self";
export const roles = ["Администратор", "Участник", "Наблюдатель"] as const;
export type Role = (typeof roles)[number];
export type Member = {
  id: string;
  name: string;
  email: string;
  role: Role;
  access: Record<string, string>;
};
export type Team = {
  id: string;
  name: string;
  description: string;
  members: string[];
  projects: string[];
};
export type Invitation = {
  id: string;
  email: string;
  role: Role;
  expires: string;
};
export type AccessRequest = {
  id: string;
  member: string;
  project: string;
  role: string;
};
export type Proposal = {
  id: string;
  title: string;
  description: string;
  author: string;
  status: string;
};
export type TaskLink = {
  assignee?: string;
  created?: boolean;
  watching?: boolean;
};
export type ProjectNotes = {
  description?: string;
  visibility?: string;
  wiki?: Record<string, string>;
};
export type WorkspaceData = {
  projectNotes?: Record<number, ProjectNotes>;
  comments?: Record<string, string[]>;
  checks?: Record<string, { id: string; title: string; done: boolean }[]>;
  logAuthors?: Record<string, string>;
  members: Member[];
  teams: Team[];
  invitations: Invitation[];
  requests: AccessRequest[];
  proposals: Proposal[];
  taskLinks: Record<string, TaskLink>;
};
export type UpdateData = (
  change: (data: WorkspaceData) => WorkspaceData,
) => void;

function initial(id: string): WorkspaceData {
  const member = (
    id: string,
    name: string,
    email: string,
    role: Role,
  ): Member => ({ id, name, email, role, access: {} });
  const self = member(
    selfId,
    "Анна Смирнова",
    "anna@example.com",
    "Администратор",
  );
  const empty: WorkspaceData = {
    members: [self],
    teams: [],
    invitations: [],
    requests: [],
    proposals: [],
    taskLinks: {},
  };
  if (id !== "studio") return empty;
  return {
    ...empty,
    members: [
      self,
      member("ivan", "Иван Петров", "ivan@example.com", "Участник"),
      member("maria", "Мария Волкова", "maria@example.com", "Участник"),
      member("elena", "Елена Кузнецова", "elena@example.com", "Наблюдатель"),
      member("dmitry", "Дмитрий Соколов", "dmitry@example.com", "Участник"),
    ],
    teams: [
      {
        id: "dev",
        name: "Разработка",
        description: "Интерфейсы и сервисы",
        members: ["ivan", "maria", "dmitry"],
        projects: [],
      },
      {
        id: "design",
        name: "Дизайн",
        description: "Исследования и интерфейсы",
        members: [selfId, "elena"],
        projects: [],
      },
      {
        id: "support",
        name: "Поддержка",
        description: "Работа с обращениями",
        members: ["dmitry"],
        projects: [],
      },
    ],
    requests: [
      {
        id: "site",
        member: "elena",
        project: "Перезапуск сайта",
        role: "Наблюдатель",
      },
      {
        id: "portal",
        member: "dmitry",
        project: "Клиентский портал",
        role: "Разработчик",
      },
    ],
    proposals: [
      {
        id: "templates",
        title: "Шаблоны для типовых задач",
        description: "Повторяющиеся процессы команды",
        author: "ivan",
        status: "На рассмотрении",
      },
      {
        id: "export",
        title: "Экспорт отчёта по времени",
        description: "Отчёт для заказчика",
        author: "maria",
        status: "Запланировано",
      },
      {
        id: "due",
        title: "Уведомления о сроках",
        description: "Напоминания перед дедлайном",
        author: selfId,
        status: "Принято",
      },
    ],
  };
}

export const dataKey = (id: string) => "hedgehog.workspace.v1." + id;
export function readWorkspace(id: string): WorkspaceData {
  const stored = localStorage.getItem(dataKey(id));
  return stored ? { ...initial(id), ...JSON.parse(stored) } : initial(id);
}
export function useWorkspaceData(id: string): [WorkspaceData, UpdateData] {
  const [data, setData] = useState(() => readWorkspace(id));
  function update(change: (value: WorkspaceData) => WorkspaceData) {
    const next = change(readWorkspace(id));
    localStorage.setItem(dataKey(id), JSON.stringify(next));
    setData(next);
  }
  return [data, update];
}

export function decideRequest(
  data: WorkspaceData,
  id: string,
  grant?: { key: string; role: string },
): WorkspaceData {
  const request = data.requests.find((r) => r.id === id);
  if (!request) return data;
  return {
    ...data,
    requests: data.requests.filter((r) => r.id !== id),
    members: grant
      ? data.members.map((m) =>
          m.id === request.member
            ? { ...m, access: { ...m.access, [grant.key]: grant.role } }
            : m,
        )
      : data.members,
  };
}
