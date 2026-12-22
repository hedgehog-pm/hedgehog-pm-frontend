import {
  AppstoreOutlined,
  BarsOutlined,
  PlusOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { Link } from "react-router";
import Input from "../../../../ui/atoms/input/Input";
import Segmented from "../../../../ui/atoms/segmented/Segmented";
import Button from "../../../../ui/atoms/button/Button";
import { EmptyState } from "../../components/EmptyState/EmptyState";
import { useText } from "../../components/SectionUI";
import type { WorkspaceData } from "../../model/workspaceData";
import type { Snapshot } from "../../useOverview";
import styles from "./ProjectDirectory.module.scss";
import { useTranslation } from "react-i18next";
import { useProjectDirectory } from "./hooks/useProjectDirectory";

type ProjectDirectoryProps = {
  local: Pick<WorkspaceData, "projectNotes">;
  data: Snapshot;
  query: string;
  base: string;
  create: () => void;
  reload: () => void;
};

export const ProjectDirectory = ({
  local,
  data,
  query,
  base,
  create,
  reload,
}: ProjectDirectoryProps) => {
  const { t } = useTranslation();
  const l = useText();
  const { state, functions } = useProjectDirectory({ local, data, query });

  return (
    <div className={styles.catalog}>
      <header className={styles.toolbar}>
        <h1>{t("projects")}</h1>

        <Segmented
          className={styles.viewSwitch}
          value={state.view}
          onChange={functions.setView}
          options={[
            {
              value: "grid",
              label: (
                <span
                  aria-label={l("Карточки")}
                  title={l("Карточки")}
                  role="img"
                >
                  <AppstoreOutlined />
                </span>
              ),
            },
            {
              value: "list",
              label: (
                <span aria-label={l("Список")} title={l("Список")} role="img">
                  <BarsOutlined />
                </span>
              ),
            },
          ]}
        />

        <Button variant="accent-alt" icon={<PlusOutlined />} onClick={create}>
          {t("createProject")}
        </Button>

        <div className={styles.searchRow}>
          <Input
            type="search"
            prefix={<SearchOutlined />}
            aria-label={l("Поиск проектов")}
            placeholder={l("Поиск проектов")}
            value={state.search}
            onChange={functions.setSearch}
            allowClear
          />
        </div>
      </header>
      {data.failed && (
        <p role="alert">
          {l("Ошибка загрузки данных")}{" "}
          <Button onClick={reload}>{t("repeat")}</Button>
        </p>
      )}
      <div className={styles.projects} data-view={state.view}>
        {state.projectCards.map(
          ({ project, description, metrics, colorIndex }) => (
            <article className={styles.project} key={project.id}>
              <div className={styles.copy}>
                <h2>
                  <i aria-hidden="true" data-color={colorIndex} />
                  <Link to={`${base}/${project.id}/overview`}>
                    {project.name}
                  </Link>
                </h2>
                <code>{project.key}</code>
                {description && <p>{description}</p>}
              </div>
              <dl>
                {metrics.map((metric) => (
                  <div key={metric.name}>
                    <dt>{metric.name}</dt>
                    <dd>{metric.value}</dd>
                  </div>
                ))}
              </dl>
            </article>
          ),
        )}
      </div>
      {!state.hasProjects &&
        !data.failed &&
        (data.list ? (
          <EmptyState
            kind={state.hasProjects ? "search" : "folder"}
            title={l(
              state.hasProjects ? "Проекты не найдены" : "Проектов пока нет",
            )}
            hint={l(
              state.hasProjects
                ? "Попробуйте другое название или ключ проекта."
                : "Создайте первый проект, чтобы начать работу с задачами.",
            )}
          />
        ) : (
          <p role="status">{l("Загрузка…")}</p>
        ))}
    </div>
  );
};
