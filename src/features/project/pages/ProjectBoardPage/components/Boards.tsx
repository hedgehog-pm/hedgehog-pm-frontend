import { EmptyState } from "../../../../workspaces/components/EmptyState/EmptyState";
import { Skeleton } from "../../../Skeleton";
import { Input } from "antd";
import Button from "../../../../../ui/atoms/button/Button";
import { ProjectDialog } from "../../../ProjectDialog";
import layout from "../Board.module.scss";
import styles from "../../../Project.module.scss";
import BoardView from "./BoardView";
import { useBoards } from "../hooks/useBoards";
import { useTranslation } from "react-i18next";

const Boards = ({ filters }: { filters: string }) => {
  const { t } = useTranslation();
  const { state, functions } = useBoards();

  if (state.isPending) return <Skeleton />;

  const boardPicker = (
    <select
      aria-label={t("board")}
      className={styles.control}
      value={state.activeBoardId ?? ""}
      onChange={(e) => functions.selectBoard(Number(e.target.value))}
    >
      {state.boards.map((board) => (
        <option key={board.id} value={board.id}>
          {board.name}
        </option>
      ))}
    </select>
  );

  return (
    <>
      {!state.activeBoardId && !state.error && (
        <div className={layout.toolbar} data-board-tools>
          <Button
            variant="accent"
            onClick={() => functions.setIsCreating(true)}
          >
            {t("createBoard")}
          </Button>
        </div>
      )}
      {state.error && (
        <p role="alert">
          {state.error}{" "}
          <Button onClick={functions.refreshBoards}>{t("repeat")}</Button>
        </p>
      )}
      {state.activeBoardId ? (
        <BoardView
          key={state.activeBoardId}
          id={state.activeBoardId}
          filters={filters}
          picker={boardPicker}
          create={() => functions.setIsCreating(true)}
          changed={functions.refreshBoards}
        />
      ) : (
        !state.error && (
          <EmptyState
            kind="folder"
            title={t("noBoards")}
            hint={t("createFirstBoard")}
          />
        )
      )}
      {state.isCreating && (
        <ProjectDialog
          title={t("createBoard")}
          submit={t("create")}
          close={() => functions.setIsCreating(false)}
          onSave={functions.createBoard}
        >
          <label>
            {t("name")}
            <Input name="name" autoFocus required />
          </label>
        </ProjectDialog>
      )}
    </>
  );
};

export default Boards;
