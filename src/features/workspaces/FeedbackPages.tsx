import { useState, type FormEvent } from "react";
import { Input, Modal } from "antd";
import { NavLink } from "react-router";
import Button from "../../ui/atoms/button/Button";
import { DataTable, Heading, matches, useText } from "./components/SectionUI";
import type { DirectoryProps } from "./PeopleDirectory";
import { decideRequest, selfId, type Proposal } from "./model/workspaceData";
import styles from "./WorkspaceOverview.module.scss";

const statuses = ["На рассмотрении", "Запланировано", "Принято", "Отклонено"];
export function FeedbackPages({
  local,
  update,
  projects,
  query,
  base,
  section,
}: DirectoryProps & { section: string }) {
  const l = useText();
  const proposals = section === "proposals";
  const [draft, edit] = useState<Proposal>();
  const [reviewId, review] = useState("");
  const request = local.requests.find((r) => r.id === reviewId);
  const name = (id: string) =>
    local.members.find((m) => m.id === id)?.name ?? "—";
  const visibleRequests = local.requests.filter((r) =>
    matches(query, name(r.member), r.project, r.role),
  );
  const visibleProposals = local.proposals.filter((p) =>
    matches(query, p.title, p.description, name(p.author), p.status),
  );
  function save(e: FormEvent) {
    e.preventDefault();
    if (!draft || !draft.title.trim()) return;
    const proposal = {
      ...draft,
      title: draft.title.trim(),
      description: draft.description.trim(),
    };
    update((d) => ({
      ...d,
      proposals: d.proposals.some((p) => p.id === proposal.id)
        ? d.proposals.map((p) => (p.id === proposal.id ? proposal : p))
        : [...d.proposals, proposal],
    }));
    edit(undefined);
  }
  return (
    <>
      <Heading
        title={l(proposals ? "Предложения" : "Заявки на доступ")}
        subtitle={l(
          proposals
            ? "Идеи и улучшения от участников пространства"
            : "Проверьте запрос и назначьте роль перед одобрением",
        )}
        action={proposals ? l("Новое предложение") : undefined}
        onAction={() =>
          edit({
            id: crypto.randomUUID(),
            title: "",
            description: "",
            author: selfId,
            status: statuses[0],
          })
        }
      />
      <nav className={styles.tabs}>
        <NavLink to={base + "/requests"}>
          {l("Заявки")} · {local.requests.length}
        </NavLink>
        <NavLink to={base + "/proposals"}>
          {l("Предложения")} · {local.proposals.length}
        </NavLink>
      </nav>
      {proposals ? (
        <DataTable
          headers={["Предложение", "Автор", "Статус", ""].map(l)}
          empty={!visibleProposals.length ? l("Предложений нет") : undefined}
        >
          {visibleProposals.map((p) => (
            <tr key={p.id}>
              <td>
                {p.title}
                <small>{p.description}</small>
              </td>
              <td>{name(p.author)}</td>
              <td>
                <span className={styles.badge}>{l(p.status)}</span>
              </td>
              <td>
                <button onClick={() => edit(p)}>{l("Открыть")}</button>
              </td>
            </tr>
          ))}
        </DataTable>
      ) : (
        <>
          <DataTable
            headers={[
              "Пользователь",
              "Запрос",
              "Предлагаемая роль",
              "Действие",
            ].map(l)}
            empty={!visibleRequests.length ? l("Заявок нет") : undefined}
          >
            {visibleRequests.map((r) => (
              <tr key={r.id}>
                <td>{name(r.member)}</td>
                <td>{r.project}</td>
                <td>{l(r.role)}</td>
                <td>
                  <button onClick={() => review(r.id)}>
                    {l("Рассмотреть")}
                  </button>
                </td>
              </tr>
            ))}
          </DataTable>
          <aside className={styles.note}>
            <strong>{l("Роль будет назначена в указанном проекте")}</strong>
            <p>
              {l(
                "Одобрение заявки не меняет роль человека в рабочем пространстве.",
              )}
            </p>
          </aside>
        </>
      )}
      {request && (
        <Modal
          open
          title={l("Рассмотреть")}
          footer={null}
          onCancel={() => review("")}
        >
          <form
            className={styles.form}
            onSubmit={(e) => {
              e.preventDefault();
              const form = new FormData(e.currentTarget);
              update((d) =>
                decideRequest(d, request.id, {
                  key: String(form.get("project")),
                  role: String(form.get("role")),
                }),
              );
              review("");
            }}
          >
            <p>
              {name(request.member)} · {request.project}
            </p>
            <label>
              {l("Проект")}
              <select
                required
                name="project"
                defaultValue={
                  projects.find(
                    (p) =>
                      p.name === request.project || p.key === request.project,
                  )?.key ?? ""
                }
              >
                <option value="">{l("Выберите проект")}</option>
                {projects
                  .filter(
                    (p) =>
                      p.name === request.project || p.key === request.project,
                  )
                  .map((p) => (
                    <option key={p.key} value={p.key}>
                      {p.name}
                    </option>
                  ))}
              </select>
            </label>
            {!projects.some(
              (p) => p.name === request.project || p.key === request.project,
            ) && <p>{l("Запрошенный проект недоступен")}</p>}
            <label>
              {l("Предлагаемая роль")}
              <select name="role" defaultValue={request.role}>
                {["Разработчик", "Наблюдатель", "Администратор"].map((r) => (
                  <option key={r} value={r}>
                    {l(r)}
                  </option>
                ))}
              </select>
            </label>
            <Button
              htmlType="submit"
              variant="accent"
              disabled={
                !projects.some(
                  (p) =>
                    p.name === request.project || p.key === request.project,
                )
              }
            >
              {l("Одобрить")}
            </Button>
            <Button
              onClick={() => {
                update((d) => decideRequest(d, request.id));
                review("");
              }}
            >
              {l("Отклонить")}
            </Button>
          </form>
        </Modal>
      )}
      {draft && (
        <Modal
          open
          title={l("Предложение")}
          footer={null}
          onCancel={() => edit(undefined)}
        >
          <form className={styles.form} onSubmit={save}>
            <label>
              {l("Название")}
              <Input
                required
                autoFocus
                value={draft.title}
                onChange={(e) => edit({ ...draft, title: e.target.value })}
              />
            </label>
            <label>
              {l("Описание")}
              <Input.TextArea
                value={draft.description}
                onChange={(e) =>
                  edit({ ...draft, description: e.target.value })
                }
              />
            </label>
            <label>
              {l("Статус")}
              <select
                value={draft.status}
                onChange={(e) => edit({ ...draft, status: e.target.value })}
              >
                {statuses.map((s) => (
                  <option value={s} key={s}>
                    {l(s)}
                  </option>
                ))}
              </select>
            </label>
            <Button
              htmlType="submit"
              variant="accent"
              disabled={!draft.title.trim()}
            >
              {l("Сохранить")}
            </Button>
          </form>
        </Modal>
      )}
    </>
  );
}
