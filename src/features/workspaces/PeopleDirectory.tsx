import { useState, type FormEvent } from "react";
import { Input, Modal, Select } from "antd";
import { Link } from "react-router";
import Button from "../../ui/atoms/button/Button";
import { DataTable, Heading, matches, useText } from "./components/SectionUI";
import type { Project } from "./model/tracker";
import {
  roles,
  selfId,
  type Role,
  type Team,
  type UpdateData,
  type WorkspaceData,
} from "./model/workspaceData";
import styles from "./WorkspaceOverview.module.scss";

export type DirectoryProps = {
  local: WorkspaceData;
  update: UpdateData;
  projects: Project[];
  query: string;
  base: string;
};
const projectRoles = ["Наблюдатель", "Разработчик", "Администратор"];

export function Teams({ local, update, projects, query }: DirectoryProps) {
  const l = useText();
  const [search, setSearch] = useState("");
  const [draft, setDraft] = useState<Team>();
  const [error, setError] = useState("");
  function edit(team: Team) {
    setDraft(team);
    setError("");
  }
  const visible = local.teams.filter((t) =>
    [search, query].every((q) => matches(q, t.name, t.description)),
  );
  function submit(e: FormEvent) {
    e.preventDefault();
    if (!draft) return;
    const team = {
      ...draft,
      name: draft.name.trim(),
      description: draft.description.trim(),
    };
    if (
      !team.name ||
      local.teams.some(
        (t) =>
          t.id !== team.id && t.name.toLowerCase() === team.name.toLowerCase(),
      )
    ) {
      setError("Введите уникальное название команды");
      return;
    }
    update((d) => ({
      ...d,
      teams: d.teams.some((t) => t.id === team.id)
        ? d.teams.map((t) => (t.id === team.id ? team : t))
        : [...d.teams, team],
    }));
    setDraft(undefined);
  }
  return (
    <>
      <Heading
        title={l("Команды")}
        subtitle={l("Участники и направления работы в пространстве")}
        action={l("Создать команду")}
        onAction={() =>
          edit({
            id: crypto.randomUUID(),
            name: "",
            description: "",
            members: [],
            projects: [],
          })
        }
      />
      <div className={styles.tools}>
        <Input
          allowClear
          aria-label={l("Поиск команды")}
          placeholder={l("Поиск команды")}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <DataTable
        headers={["Команда", "Участники", "Проекты", ""].map(l)}
        empty={!visible.length ? l("Команды не найдены") : undefined}
      >
        {visible.map((t) => (
          <tr key={t.id}>
            <td>
              {t.name}
              <small>{t.description}</small>
            </td>
            <td>
              {local.members
                .filter((m) => t.members.includes(m.id))
                .map((m) => m.name)
                .join(", ") || "—"}
            </td>
            <td>{t.projects.length}</td>
            <td>
              <button onClick={() => edit(t)}>{l("Открыть")}</button>
            </td>
          </tr>
        ))}
      </DataTable>
      {draft && (
        <Modal
          open
          title={l("Команда")}
          footer={null}
          onCancel={() => setDraft(undefined)}
        >
          <form className={styles.form} onSubmit={submit}>
            <label>
              {l("Название")}
              <Input
                required
                autoFocus
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              />
            </label>
            <label>
              {l("Описание")}
              <Input.TextArea
                value={draft.description}
                onChange={(e) =>
                  setDraft({ ...draft, description: e.target.value })
                }
              />
            </label>
            <label>
              {l("Участники")}
              <Select
                mode="multiple"
                aria-label={l("Участники")}
                value={draft.members}
                options={local.members.map((m) => ({
                  value: m.id,
                  label: m.name,
                }))}
                onChange={(members) => setDraft({ ...draft, members })}
              />
            </label>
            <label>
              {l("Проекты")}
              <Select
                mode="multiple"
                aria-label={l("Проекты")}
                value={draft.projects}
                options={projects.map((p) => ({ value: p.key, label: p.name }))}
                onChange={(items) => setDraft({ ...draft, projects: items })}
              />
            </label>
            {error && <p role="alert">{l(error)}</p>}
            <Button htmlType="submit" variant="accent">
              {l("Сохранить")}
            </Button>
          </form>
        </Modal>
      )}
    </>
  );
}

export function People({
  local,
  update,
  projects,
  query,
  base,
  section,
}: DirectoryProps & { section: string }) {
  const l = useText();
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [project, setProject] = useState("");
  const [editing, edit] = useState<string>();
  const [inviting, invite] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const current = local.members.find((m) => m.id === editing);
  const visible = local.members.filter(
    (m) =>
      (!role || role === m.role) &&
      (!project || m.access[project]) &&
      [query, search].every((q) => matches(q, m.name, m.email)),
  );
  const invitations = local.invitations.filter((i) => matches(query, i.email));
  function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email")).trim().toLowerCase();
    if (
      local.members.some((m) => m.email === email) ||
      local.invitations.some(
        (i) => i.email === email && Date.parse(i.expires) > Date.now(),
      )
    ) {
      setError("Этот адрес уже добавлен");
      return;
    }
    const entry = {
      id: crypto.randomUUID(),
      email,
      role: form.get("role") as Role,
      expires: new Date(Date.now() + 7 * 86400000).toISOString(),
    };
    update((d) => ({ ...d, invitations: [...d.invitations, entry] }));
    invite(false);
    setNotice("Приглашение сохранено в этом браузере");
  }
  function rights(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!current) return;
    const form = new FormData(e.currentTarget);
    const access = { ...current.access };
    for (const p of projects) {
      const value = String(form.get(p.key) || "");
      if (value) access[p.key] = value;
      else delete access[p.key];
    }
    const nextRole =
      current.id === selfId ? current.role : (form.get("role") as Role);
    update((d) => ({
      ...d,
      members: d.members.map((m) =>
        m.id === current.id ? { ...m, role: nextRole, access } : m,
      ),
    }));
    edit(undefined);
  }
  const invites = section === "invitations";
  return (
    <>
      <Heading
        title={l(
          invites
            ? "Приглашения"
            : section === "roles"
              ? "Роли и доступ"
              : "Участники пространства",
        )}
        subtitle={l(
          invites
            ? "Приглашения в рабочее пространство"
            : "Роли в пространстве и проектах назначаются независимо",
        )}
        action={l("Пригласить")}
        onAction={() => {
          invite(true);
          setError("");
          setNotice("");
        }}
      />
      {notice && (
        <p role="status">
          {l(notice)} ·{" "}
          <Link to={base + "/invitations"}>{l("Приглашения")}</Link>
        </p>
      )}
      {invites ? (
        <DataTable
          headers={["Почта", "Роль в пространстве", "Действует до", ""].map(l)}
          empty={!invitations.length ? l("Нет приглашений") : undefined}
        >
          {invitations.map((i) => (
            <tr key={i.id}>
              <td>{i.email}</td>
              <td>{l(i.role)}</td>
              <td>{new Date(i.expires).toLocaleDateString()}</td>
              <td>
                <button
                  onClick={() =>
                    update((d) => ({
                      ...d,
                      invitations: d.invitations.filter((v) => v.id !== i.id),
                    }))
                  }
                >
                  {l("Отозвать")}
                </button>
              </td>
            </tr>
          ))}
        </DataTable>
      ) : (
        <>
          <div className={styles.tools}>
            <Input
              allowClear
              placeholder={l("Поиск по имени или почте")}
              aria-label={l("Поиск по имени или почте")}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select
              aria-label={l("Все роли")}
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="">{l("Все роли")}</option>
              {roles.map((r) => (
                <option key={r} value={r}>
                  {l(r)}
                </option>
              ))}
            </select>
            <select
              aria-label={l("Все проекты")}
              value={project}
              onChange={(e) => setProject(e.target.value)}
            >
              <option value="">{l("Все проекты")}</option>
              {projects.map((p) => (
                <option key={p.key} value={p.key}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <DataTable
            headers={[
              "Участник",
              "Роль в пространстве",
              "Доступ к проектам",
              "",
            ].map(l)}
            empty={!visible.length ? l("Участники не найдены") : undefined}
          >
            {visible.map((m) => (
              <tr key={m.id}>
                <td>
                  {m.name}
                  <small>{m.email}</small>
                </td>
                <td>{l(m.role)}</td>
                <td>{Object.keys(m.access).length}</td>
                <td>
                  <button onClick={() => edit(m.id)}>{l("Права")}</button>
                </td>
              </tr>
            ))}
          </DataTable>
        </>
      )}
      {current && (
        <Modal
          open
          title={current.name}
          footer={null}
          onCancel={() => edit(undefined)}
        >
          <form className={styles.form} onSubmit={rights}>
            <label>
              {l("Роль в пространстве")}
              <select
                name="role"
                defaultValue={current.role}
                disabled={current.id === selfId}
              >
                {roles.map((r) => (
                  <option key={r} value={r}>
                    {l(r)}
                  </option>
                ))}
              </select>
            </label>
            {projects.map((p) => (
              <label key={p.key}>
                {p.name}
                <select name={p.key} defaultValue={current.access[p.key] ?? ""}>
                  <option value="">{l("Без доступа")}</option>
                  {projectRoles.map((r) => (
                    <option key={r} value={r}>
                      {l(r)}
                    </option>
                  ))}
                </select>
              </label>
            ))}
            <Button htmlType="submit" variant="accent">
              {l("Сохранить")}
            </Button>
          </form>
        </Modal>
      )}
      {inviting && (
        <Modal
          open
          title={l("Пригласить")}
          footer={null}
          onCancel={() => invite(false)}
        >
          <form className={styles.form} onSubmit={send}>
            <label>
              {l("Почта")}
              <Input type="email" name="email" required autoFocus />
            </label>
            <label>
              {l("Роль в пространстве")}
              <select name="role" defaultValue="Участник">
                {roles.map((r) => (
                  <option key={r} value={r}>
                    {l(r)}
                  </option>
                ))}
              </select>
            </label>
            <p>{l("Приглашение сохраняется локально без отправки письма.")}</p>
            {error && <p role="alert">{l(error)}</p>}
            <Button htmlType="submit" variant="accent">
              {l("Пригласить")}
            </Button>
          </form>
        </Modal>
      )}
    </>
  );
}
