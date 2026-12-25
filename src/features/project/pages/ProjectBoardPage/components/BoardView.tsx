import { type ReactNode } from "react";
import { useBoardView } from "../hooks/useBoardView";
import { useTrackerLabel } from "../../../../workspaces/trackerLabel";
import { useText } from "../../../../workspaces/components/SectionUI";
import Button from "../../../../../ui/atoms/button/Button";
import { Dropdown } from "antd";
import style from "../Board.module.scss";
import { useTranslation } from "react-i18next";
import { EmptyState } from "../../../../workspaces/components/EmptyState/EmptyState";
import { BoardCanvas } from "./BoardCanvas";
import { ProjectDialog } from "../../../ProjectDialog";
import Input from "../../../../../ui/atoms/input/Input";
import { Skeleton } from "../../../Skeleton";
import { MoveTaskDialog } from "./MoveTaskDialog";

const ACTION_LABELS = {
  rename: "Переименовать доску",
  delete: "Удалить доску",
  column: "Колонка",
  "remove-column": "Удалить колонку",
};

interface BoardViewProps {
  create: () => void;
  picker: ReactNode;
  id: number;
  filters: string;
  changed: () => void;
}

const BoardView = ({
  id,
  filters,
  changed,
  picker,
  create,
}: BoardViewProps) => {
  const { t } = useTranslation();
  const l = useText();
  const label = useTrackerLabel();

  const { state, functions } = useBoardView({ id, filters, changed });

  if (!state.board && !state.loaded.error) return <Skeleton />;

  if (!state.board)
    return (
      <p role="alert">
        {state.loaded.error || l("Загрузка…")}{" "}
        {state.loaded.error && (
          <Button onClick={state.loaded.refresh}>{t("repeat")}</Button>
        )}
      </p>
    );

  return (
    <>
      <div className={style.toolbar} data-board-tools>
        {picker}
        {state.canAddColumn ? (
          <Button
            disabled={state.busy || state.loaded.pending}
            onClick={() => functions.setAction({ kind: "column" })}
          >
            {l("Добавить колонку")}
          </Button>
        ) : (
          <Button onClick={create}>{l("Создать доску")}</Button>
        )}
        <Dropdown
          trigger={["click"]}
          menu={{
            items: [
              ...(state.canAddColumn
                ? [
                    {
                      key: "create",
                      label: l("Создать доску"),
                      onClick: create,
                    },
                  ]
                : []),
              {
                key: "rename",
                label: l(ACTION_LABELS.rename),
                onClick: () => functions.setAction({ kind: "rename" }),
              },
              {
                key: "delete",
                label: l(ACTION_LABELS.delete),
                danger: true,
                onClick: () => functions.setAction({ kind: "delete" }),
              },
            ],
          }}
        >
          <button
            disabled={state.busy || state.loaded.pending}
            className={style.settings}
            aria-label={l("Настройки доски")}
            title={l("Настройки доски")}
          >
            ⋯
          </button>
        </Dropdown>
      </div>
      {state.loaded.error && (
        <p role="alert">
          {state.loaded.error}{" "}
          <Button onClick={functions.refreshBoard}>{t("repeat")}</Button>
        </p>
      )}
      {!state.board.columns.length && (
        <EmptyState
          title={l("На доске пока нет колонок")}
          hint={l("Добавьте колонку и выберите статусы, чтобы увидеть задачи.")}
        />
      )}
      {state.notice && (
        <p role="status" className={style.notice}>
          {state.notice}
        </p>
      )}
      <BoardCanvas
        sharedScheme={state.sharedScheme}
        columns={state.board.columns}
        filtered={!!filters}
        busy={state.busy || state.loaded.pending}
        move={functions.handleDrop}
        configure={(column) => functions.setAction({ kind: "column", column })}
        remove={(column) =>
          functions.setAction({ kind: "remove-column", column })
        }
        shift={functions.shiftColumn}
      />
      {state.action && (
        <ProjectDialog
          title={l(ACTION_LABELS[state.action.kind])}
          danger={
            state.action.kind === "delete" ||
            state.action.kind === "remove-column"
          }
          submit={l(
            state.action.kind.includes("delete") ||
              state.action.kind === "remove-column"
              ? "Удалить"
              : "Сохранить",
          )}
          close={() => functions.setAction(undefined)}
          onSave={functions.handleDialogSave}
        >
          {state.action.kind === "delete" ||
          state.action.kind === "remove-column" ? (
            <p>{state.action.column?.name ?? state.board.name}</p>
          ) : (
            <label>
              {t("name")}
              <Input
                name="name"
                required
                defaultValue={
                  state.action.kind === "rename"
                    ? state.board.name
                    : state.action.column?.name
                }
              />
            </label>
          )}
          {state.action.kind === "column" && (
            <>
              <label>
                {l("Позиция")}
                <select
                  name="position"
                  defaultValue={
                    state.action.column?.position ?? state.board.columns.length
                  }
                >
                  {Array.from(
                    {
                      length:
                        state.board.columns.length +
                        (state.action.column ? 0 : 1),
                    },
                    (_, i) => (
                      <option key={i} value={i}>
                        {i + 1}
                      </option>
                    ),
                  )}
                </select>
              </label>
              <fieldset className={style.statusOptions}>
                <legend>Статусы колонки</legend>
                {state.availableStatuses.map((s, index) => (
                  <label key={s.id}>
                    <input
                      type="checkbox"
                      name="statuses"
                      value={s.id}
                      defaultChecked={
                        state.action?.column
                          ? state.action.column.status_ids.includes(s.id)
                          : index === 0
                      }
                    />
                    {label(s.name)}
                  </label>
                ))}
              </fieldset>
            </>
          )}
        </ProjectDialog>
      )}
      {state.move && (
        <MoveTaskDialog
          task={state.move.task}
          columns={state.board.columns}
          target={state.move.column?.id}
          before={state.move.before}
          url={state.url}
          close={() => functions.setMove(undefined)}
          done={() => {
            functions.refreshProject();
            functions.refreshBoard();
          }}
        />
      )}
    </>
  );
};

export default BoardView;
